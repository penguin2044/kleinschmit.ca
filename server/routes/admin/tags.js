import { Router } from 'express';
import { query } from '../../db.js';
import { HttpError, notFound } from '../../lib/errors.js';
import { clean, oneOf, requireFields, toInt } from '../../lib/validate.js';

const router = Router();
export const GROUPS = ['Front end', 'Back end', 'Tools and databases'];

// GET /api/admin/tags — with "used in" counts
router.get('/', async (req, res) => {
    const { rows } = await query(
        `SELECT t.*, count(pt.project_id)::int AS used_in
         FROM tags t LEFT JOIN project_tags pt ON pt.tag_id = t.id
         GROUP BY t.id ORDER BY t.skills_group, t.id`
    );
    res.json(rows);
});

async function save(res, sql, params, status = 200) {
    try {
        const { rows } = await query(sql, params);
        if (!rows.length) throw notFound('Tag not found');
        res.status(status).json(rows[0]);
    } catch (err) {
        if (err.code === '23505') throw new HttpError(409, 'That tag already exists');
        throw err;
    }
}

// POST /api/admin/tags  { name, skills_group }
router.post('/', async (req, res) => {
    requireFields(req.body, ['name', 'skills_group']);
    await save(res, 'INSERT INTO tags (name, skills_group) VALUES ($1, $2) RETURNING *',
        [clean(req.body.name, 60), oneOf(req.body.skills_group, GROUPS, 'skills_group')], 201);
});

// PUT /api/admin/tags/:id  { name, skills_group }
router.put('/:id', async (req, res) => {
    requireFields(req.body, ['name', 'skills_group']);
    await save(res, 'UPDATE tags SET name = $2, skills_group = $3 WHERE id = $1 RETURNING *',
        [toInt(req.params.id), clean(req.body.name, 60), oneOf(req.body.skills_group, GROUPS, 'skills_group')]);
});

// DELETE /api/admin/tags/:id — also removes it from any projects
router.delete('/:id', async (req, res) => {
    const { rowCount } = await query('DELETE FROM tags WHERE id = $1', [toInt(req.params.id)]);
    if (!rowCount) throw notFound('Tag not found');
    res.json({ ok: true });
});

export default router;
