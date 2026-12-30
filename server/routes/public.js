import { Router } from 'express';
import { query } from '../db.js';
import { badRequest } from '../lib/errors.js';
import { clean, isEmail } from '../lib/validate.js';
import { sendMessageAlert } from '../lib/email.js';
import { formLimit } from '../middleware/limits.js';

const router = Router();

// Shared SQL: published projects with their tag names and main image path
const PROJECT_SELECT = `
    SELECT p.id, p.slug, p.title, p.summary, p.github_url, p.website_url, p.featured,
           COALESCE(array_agg(DISTINCT t.name) FILTER (WHERE t.id IS NOT NULL), '{}') AS tags,
           (SELECT m.file_path FROM project_media pm JOIN media m ON m.id = pm.media_id
             WHERE pm.project_id = p.id AND pm.role = 'main' LIMIT 1) AS cover
    FROM projects p
    LEFT JOIN project_tags pt ON pt.project_id = p.id
    LEFT JOIN tags t ON t.id = pt.tag_id
    WHERE p.status = 'published'`;

// GET /api/content — all site text, lists, availability and pins in one call
router.get('/content', async (req, res) => {
    const [content, lists, pins] = await Promise.all([
        query('SELECT key, value FROM site_content'),
        query('SELECT list_key, data FROM site_lists ORDER BY list_key, sort_order'),
        query('SELECT id, place_key, x, y, map_id FROM pins'),
    ]);

    const text = Object.fromEntries(content.rows.map((r) => [r.key, r.value]));
    const grouped = {};
    for (const r of lists.rows) (grouped[r.list_key] ??= []).push(r.data);

    res.json({ content: text, lists: grouped, pins: pins.rows });
});

// GET /api/projects — published projects for the deck, plain view and cards
router.get('/projects', async (req, res) => {
    const { rows } = await query(`${PROJECT_SELECT} GROUP BY p.id ORDER BY p.sort_order, p.id`);
    res.json(rows);
});

// GET /api/projects/:slug — one project with its full write-up and gallery
router.get('/projects/:slug', async (req, res) => {
    const { rows } = await query(
        `SELECT p.*, COALESCE(array_agg(DISTINCT t.name) FILTER (WHERE t.id IS NOT NULL), '{}') AS tags
         FROM projects p
         LEFT JOIN project_tags pt ON pt.project_id = p.id
         LEFT JOIN tags t ON t.id = pt.tag_id
         WHERE p.slug = $1 AND p.status = 'published'
         GROUP BY p.id`,
        [req.params.slug]
    );
    if (!rows.length) return res.status(404).json({ error: 'Project not found' });

    const gallery = await query(
        `SELECT m.file_path, m.alt_text, pm.role FROM project_media pm
         JOIN media m ON m.id = pm.media_id
         WHERE pm.project_id = $1 ORDER BY pm.role = 'main' DESC, pm.sort_order`,
        [rows[0].id]
    );
    res.json({ ...rows[0], gallery: gallery.rows });
});

// GET /api/tags — skills grouped (Front end / Back end / Tools and databases) with project counts
router.get('/tags', async (req, res) => {
    const { rows } = await query(
        `SELECT t.id, t.name, t.skills_group, COUNT(p.id)::int AS project_count
         FROM tags t
         LEFT JOIN project_tags pt ON pt.tag_id = t.id
         LEFT JOIN projects p ON p.id = pt.project_id AND p.status = 'published'
         GROUP BY t.id ORDER BY t.skills_group, t.id`
    );
    const groups = {};
    for (const t of rows) (groups[t.skills_group] ??= []).push(t);
    res.json(groups);
});

// GET /api/search?q=react — matching skills and projects for the search bar
router.get('/search', async (req, res) => {
    const q = `%${(req.query.q || '').trim()}%`;
    if (q === '%%') return res.json({ skills: [], projects: [] });

    const [skills, projects] = await Promise.all([
        query(
            `SELECT t.name, COUNT(p.id)::int AS project_count FROM tags t
             LEFT JOIN project_tags pt ON pt.tag_id = t.id
             LEFT JOIN projects p ON p.id = pt.project_id AND p.status = 'published'
             WHERE t.name ILIKE $1 GROUP BY t.id ORDER BY t.name LIMIT 5`, [q]),
        query(
            `SELECT slug, title FROM projects
             WHERE status = 'published' AND (title ILIKE $1 OR summary ILIKE $1)
             ORDER BY sort_order LIMIT 5`, [q]),
    ]);
    res.json({ skills: skills.rows, projects: projects.rows });
});

// Saves a form into messages and emails you. `website` is a hidden honeypot field: real people leave it empty.
async function saveMessage(req, res, type) {
    const b = req.body || {};
    if (b.website) return res.status(201).json({ ok: true }); // bot, pretend it worked

    const message = {
        type,
        name: clean(b.name, 120),
        business: clean(b.business, 160),
        email: clean(b.email, 200),
        needs: Array.isArray(b.needs) ? b.needs.map((n) => clean(n, 60)).filter(Boolean).slice(0, 20) : null,
        budget: clean(b.budget, 60),
        timeline: clean(b.timeline, 60),
        body: clean(b.message, 5000),
    };
    if (!message.name || !message.email || !message.body) throw badRequest('Name, email and message are required');
    if (!isEmail(message.email)) throw badRequest('That email doesn\'t look right');

    await query(
        `INSERT INTO messages (type, name, business, email, needs, budget, timeline, body)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [message.type, message.name, message.business, message.email, message.needs?.length ? message.needs : null, message.budget, message.timeline, message.body]
    );
    sendMessageAlert(message); // not awaited: the visitor doesn't wait for the email
    res.status(201).json({ ok: true });
}

// POST /api/contact — Contact form
router.post('/contact', formLimit, (req, res) => saveMessage(req, res, 'contact'));

// POST /api/project-request — Start a project form
router.post('/project-request', formLimit, (req, res) => saveMessage(req, res, 'project request'));

export default router;
