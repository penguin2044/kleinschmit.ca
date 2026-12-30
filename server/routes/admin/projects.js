import { Router } from 'express';
import { query, transaction } from '../../db.js';
import { badRequest, notFound } from '../../lib/errors.js';
import { clean, oneOf, requireFields, slugify, toInt } from '../../lib/validate.js';

const router = Router();

// Fields the admin form can set
const TEXT_FIELDS = ['title', 'summary', 'problem', 'built', 'tech_why', 'learned', 'github_url', 'website_url'];

// Turns the request body into clean column values
function readProject(body) {
    const p = {};
    for (const f of TEXT_FIELDS) p[f] = clean(body[f], f === 'title' ? 200 : 10000);
    p.status = body.status === undefined ? 'draft' : oneOf(body.status, ['draft', 'published'], 'status');
    p.featured = !!body.featured;
    p.tags = Array.isArray(body.tags) ? body.tags.map((t) => toInt(t, 'tag id')) : [];
    // media = [{ media_id, role: 'main' | 'thumb' }] in display order
    p.media = Array.isArray(body.media)
        ? body.media.map((m) => ({ media_id: toInt(m.media_id, 'media_id'), role: m.role === 'main' ? 'main' : 'thumb' }))
        : [];
    if (p.media.filter((m) => m.role === 'main').length > 1) throw badRequest('Only one main screenshot allowed');
    return p;
}

// Makes a slug that isn't taken yet: "my-site", "my-site-2", ...
async function uniqueSlug(db, wanted, exceptId = 0) {
    const base = slugify(wanted) || 'project';
    let slug = base;
    for (let n = 2; ; n++) {
        const { rows } = await db.query('SELECT 1 FROM projects WHERE slug = $1 AND id <> $2', [slug, exceptId]);
        if (!rows.length) return slug;
        slug = `${base}-${n}`;
    }
}

async function saveLinks(db, id, p) {
    await db.query('DELETE FROM project_tags WHERE project_id = $1', [id]);
    for (const tagId of new Set(p.tags)) {
        await db.query('INSERT INTO project_tags (project_id, tag_id) VALUES ($1, $2)', [id, tagId]);
    }
    await db.query('DELETE FROM project_media WHERE project_id = $1', [id]);
    for (const [i, m] of p.media.entries()) {
        await db.query('INSERT INTO project_media (project_id, media_id, role, sort_order) VALUES ($1, $2, $3, $4)', [id, m.media_id, m.role, i]);
    }
}

// GET /api/admin/projects — every project, drafts too (the dashboard table)
router.get('/', async (req, res) => {
    const { rows } = await query(
        `SELECT p.id, p.slug, p.title, p.status, p.featured, p.sort_order,
                COALESCE(array_agg(DISTINCT t.name) FILTER (WHERE t.id IS NOT NULL), '{}') AS tags,
                (SELECT m.file_path FROM project_media pm JOIN media m ON m.id = pm.media_id
                  WHERE pm.project_id = p.id AND pm.role = 'main' LIMIT 1) AS cover
         FROM projects p
         LEFT JOIN project_tags pt ON pt.project_id = p.id
         LEFT JOIN tags t ON t.id = pt.tag_id
         GROUP BY p.id ORDER BY p.sort_order, p.id`
    );
    res.json(rows);
});

// GET /api/admin/projects/:id — one project for the edit form
router.get('/:id', async (req, res) => {
    const id = toInt(req.params.id);
    const { rows } = await query('SELECT * FROM projects WHERE id = $1', [id]);
    if (!rows.length) throw notFound('Project not found');
    const [tags, media] = await Promise.all([
        query('SELECT t.id, t.name FROM project_tags pt JOIN tags t ON t.id = pt.tag_id WHERE pt.project_id = $1 ORDER BY t.name', [id]),
        query(`SELECT pm.media_id, pm.role, m.file_path, m.alt_text FROM project_media pm
               JOIN media m ON m.id = pm.media_id WHERE pm.project_id = $1 ORDER BY pm.sort_order`, [id]),
    ]);
    res.json({ ...rows[0], tags: tags.rows, media: media.rows });
});

// POST /api/admin/projects — add a project
router.post('/', async (req, res) => {
    requireFields(req.body, ['title']);
    const p = readProject(req.body);
    const project = await transaction(async (db) => {
        const slug = await uniqueSlug(db, req.body.slug || p.title);
        const { rows } = await db.query(
            `INSERT INTO projects (slug, title, summary, problem, built, tech_why, learned, github_url, website_url, status, featured, sort_order)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, (SELECT COALESCE(max(sort_order), 0) + 1 FROM projects))
             RETURNING *`,
            [slug, p.title, p.summary, p.problem, p.built, p.tech_why, p.learned, p.github_url, p.website_url, p.status, p.featured]
        );
        await saveLinks(db, rows[0].id, p);
        return rows[0];
    });
    res.status(201).json(project);
});

// PUT /api/admin/projects/order — save drag-and-drop order. Body: { ids: [3, 1, 2] }
router.put('/order', async (req, res) => {
    if (!Array.isArray(req.body.ids)) throw badRequest('ids must be a list');
    await transaction(async (db) => {
        for (const [i, id] of req.body.ids.entries()) {
            await db.query('UPDATE projects SET sort_order = $2 WHERE id = $1', [toInt(id), i + 1]);
        }
    });
    res.json({ ok: true });
});

// PUT /api/admin/projects/:id — edit (also publish/unpublish via status)
router.put('/:id', async (req, res) => {
    const id = toInt(req.params.id);
    requireFields(req.body, ['title']);
    const p = readProject(req.body);
    const project = await transaction(async (db) => {
        const slug = await uniqueSlug(db, req.body.slug || p.title, id);
        const { rows } = await db.query(
            `UPDATE projects SET slug=$2, title=$3, summary=$4, problem=$5, built=$6, tech_why=$7, learned=$8,
                    github_url=$9, website_url=$10, status=$11, featured=$12
             WHERE id = $1 RETURNING *`,
            [id, slug, p.title, p.summary, p.problem, p.built, p.tech_why, p.learned, p.github_url, p.website_url, p.status, p.featured]
        );
        if (!rows.length) throw notFound('Project not found');
        await saveLinks(db, id, p);
        return rows[0];
    });
    res.json(project);
});

// DELETE /api/admin/projects/:id
router.delete('/:id', async (req, res) => {
    const { rowCount } = await query('DELETE FROM projects WHERE id = $1', [toInt(req.params.id)]);
    if (!rowCount) throw notFound('Project not found');
    res.json({ ok: true });
});

export default router;
