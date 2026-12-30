import './env.js'; // must be first: loads .env before anything reads it
import express from 'express';
import helmet from 'helmet';
import session from 'express-session';
import connectPg from 'connect-pg-simple';
import path from 'node:path';
import fs from 'node:fs';
import pool from './db.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin/index.js';
import { UPLOAD_DIR } from './middleware/upload.js';

const isProd = process.env.NODE_ENV === 'production';
if (isProd && !process.env.SESSION_SECRET) {
    throw new Error('Set SESSION_SECRET in .env before running in production');
}
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.set('trust proxy', 1); // WHC runs the app behind a proxy; needed for secure cookies + rate limits

// Security headers. Fonts come from Google, so allow those.
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            'default-src': ["'self'"],
            'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            'font-src': ["'self'", 'https://fonts.gstatic.com'],
            'img-src': ["'self'", 'data:', 'blob:'],
        },
    },
}));
app.use(express.json({ limit: '1mb' }));

// Login sessions are stored in Postgres (the "session" table), cookie lasts 7 days
const PgStore = connectPg(session);
app.use(session({
    name: 'kc.sid',
    store: new PgStore({ pool, tableName: 'session' }),
    secret: process.env.SESSION_SECRET || 'dev-only-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: isProd, maxAge: 7 * 24 * 60 * 60 * 1000 },
}));

// Health check: open http://localhost:3001/api/health to see if the server is up
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'No such API route' }));

// In production the same server also hands out the built React site (npm run build -> dist/)
const dist = path.resolve(import.meta.dirname, '..', 'dist');
if (isProd && fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get(/^(?!\/api|\/uploads).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Anything that throws ends up here instead of crashing the server
app.use((err, req, res, next) => {
    const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong' : err.message });
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
