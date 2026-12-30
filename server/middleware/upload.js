import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { badRequest } from '../lib/errors.js';

export const UPLOAD_DIR = path.resolve(import.meta.dirname, '..', 'uploads'); // server/uploads, wherever it's started from

const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/svg+xml': '.svg', 'application/pdf': '.pdf' };

// Saves uploads to /uploads with a random name (keeps the original name readable at the front)
const storage = multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
        const base = path.parse(file.originalname).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'file';
        cb(null, `${base}-${crypto.randomBytes(4).toString('hex')}${TYPES[file.mimetype]}`);
    },
});

// Images (and PDFs, for the resume) up to 10 MB
export const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (TYPES[file.mimetype]) cb(null, true);
        else cb(badRequest('Only JPG, PNG, WEBP, GIF, SVG or PDF files'));
    },
});
