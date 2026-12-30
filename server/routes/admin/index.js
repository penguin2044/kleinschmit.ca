import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import authRoutes from '../auth.js';
import projects from './projects.js';
import content from './content.js';
import media from './media.js';
import tags from './tags.js';
import messages from './messages.js';
import pins from './pins.js';

// Everything under /api/admin. Login routes are open; the rest need a logged-in admin.
const router = Router();

router.use(authRoutes);          // /login, /2fa, /logout, /me
router.use(requireAdmin);        // locked: everything below this line
router.use('/projects', projects);
router.use('/media', media);
router.use('/tags', tags);
router.use('/messages', messages);
router.use('/pins', pins);
router.use(content);             // /content, /lists, /drafts, /publish, /discard

export default router;
