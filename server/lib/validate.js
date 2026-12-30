import { badRequest } from './errors.js';

// Small helpers to check request bodies. Each one throws a 400 with a readable message.

export function requireFields(body, fields) {
    const missing = fields.filter((f) => body?.[f] === undefined || body[f] === null || String(body[f]).trim() === '');
    if (missing.length) throw badRequest(`Missing: ${missing.join(', ')}`);
}

export function isEmail(value) {
    return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

// Trims a string and cuts it to a max length (stops huge spam submissions)
export function clean(value, max = 2000) {
    if (value === undefined || value === null) return null;
    const s = String(value).trim().slice(0, max);
    return s === '' ? null : s;
}

export function toInt(value, name = 'id') {
    const n = Number.parseInt(value, 10);
    if (!Number.isInteger(n)) throw badRequest(`${name} must be a number`);
    return n;
}

export function slugify(text) {
    return String(text).toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80);
}

export function oneOf(value, allowed, name) {
    if (!allowed.includes(value)) throw badRequest(`${name} must be one of: ${allowed.join(', ')}`);
    return value;
}
