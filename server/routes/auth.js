import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { verifySync } from 'otplib';
import { query } from '../db.js';
import { HttpError } from '../lib/errors.js';
import { requireFields } from '../lib/validate.js';
import { loginLimit } from '../middleware/limits.js';

// Login is 2 steps: email + password, then the 6-digit code from your authenticator app.
const router = Router();

const MAX_TRIES = 5;          // wrong passwords before the account locks
const LOCK_MINUTES = 15;
const MAX_CODE_TRIES = 5;     // wrong codes before you have to start over

// POST /api/admin/login  { email, password }
router.post('/login', loginLimit, async (req, res) => {
    requireFields(req.body, ['email', 'password']);
    const email = String(req.body.email).trim().toLowerCase();

    const { rows } = await query('SELECT * FROM admin_user WHERE lower(email) = $1', [email]);
    const user = rows[0];
    const wrong = new HttpError(401, 'Wrong email or password.');
    if (!user) throw wrong;

    if (user.locked_until && new Date(user.locked_until) > new Date()) {
        const mins = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
        throw new HttpError(423, `Too many tries. Try again in ${mins} minute${mins === 1 ? '' : 's'}.`);
    }

    const ok = await bcrypt.compare(String(req.body.password), user.password_hash);
    if (!ok) {
        const tries = user.failed_attempts + 1;
        const locked = tries >= MAX_TRIES;
        await query('UPDATE admin_user SET failed_attempts = $2, locked_until = $3 WHERE id = $1', [
            user.id,
            locked ? 0 : tries,
            locked ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000) : null,
        ]);
        if (tries >= MAX_TRIES) throw new HttpError(423, `Too many tries. Try again in ${LOCK_MINUTES} minutes.`);
        throw wrong;
    }

    await query('UPDATE admin_user SET failed_attempts = 0, locked_until = NULL WHERE id = $1', [user.id]);

    // fresh session id on login (stops session fixation)
    await new Promise((resolve, reject) => req.session.regenerate((err) => (err ? reject(err) : resolve())));
    req.session.adminId = user.id;
    req.session.verified = !user.totp_secret; // no 2FA set up = logged in straight away
    req.session.codeTries = 0;

    res.json({ needsCode: !!user.totp_secret });
});

// POST /api/admin/2fa  { code }
router.post('/2fa', loginLimit, async (req, res) => {
    if (!req.session.adminId) throw new HttpError(401, 'Log in with your password first.');
    if (req.session.verified) return res.json({ ok: true });
    requireFields(req.body, ['code']);

    const { rows } = await query('SELECT totp_secret FROM admin_user WHERE id = $1', [req.session.adminId]);
    const secret = rows[0]?.totp_secret;
    const code = String(req.body.code).replace(/\s/g, '');

    // epochTolerance 30 = also accept the code from 30 seconds ago (clock drift)
    const valid = secret && /^\d{6}$/.test(code) && verifySync({ secret, token: code, epochTolerance: 30 }).valid;
    if (!valid) {
        req.session.codeTries = (req.session.codeTries || 0) + 1;
        if (req.session.codeTries >= MAX_CODE_TRIES) {
            req.session.destroy(() => {});
            throw new HttpError(401, 'Too many wrong codes. Log in again.');
        }
        throw new HttpError(401, 'That code didn\'t work. Check your app and try again.');
    }

    req.session.verified = true;
    res.json({ ok: true });
});

// POST /api/admin/logout
router.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('kc.sid');
        res.json({ ok: true });
    });
});

// GET /api/admin/me — is someone logged in? (the React app checks this on load)
router.get('/me', async (req, res) => {
    if (!req.session.adminId || !req.session.verified) return res.json({ loggedIn: false });
    const [user, unread] = await Promise.all([
        query('SELECT email FROM admin_user WHERE id = $1', [req.session.adminId]),
        query('SELECT count(*)::int AS n FROM messages WHERE read_at IS NULL'),
    ]);
    res.json({ loggedIn: true, email: user.rows[0]?.email, unread: unread.rows[0].n });
});

export default router;
