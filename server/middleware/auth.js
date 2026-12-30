import { HttpError } from '../lib/errors.js';

// Put this in front of any admin route. Only a fully logged-in session (password + code) gets through.
export function requireAdmin(req, res, next) {
    if (req.session?.adminId && req.session.verified) return next();
    next(new HttpError(401, 'Please log in'));
}
