import { rateLimit } from 'express-rate-limit';

// Stops bots from spamming the forms or guessing passwords.
const json = (message) => ({ standardHeaders: true, legacyHeaders: false, message: { error: message } });

// 5 form posts per 10 minutes per visitor
export const formLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 5, ...json('Too many messages, please try again later') });

// 10 login attempts per 15 minutes per visitor (the account also locks itself, see routes/auth.js)
export const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, ...json('Too many login attempts, please wait') });
