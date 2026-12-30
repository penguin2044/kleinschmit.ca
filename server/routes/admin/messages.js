import { Router } from 'express';
import { query } from '../../db.js';
import { notFound } from '../../lib/errors.js';
import { clean, oneOf, toInt } from '../../lib/validate.js';

const router = Router();
const STATUSES = ['new', 'replied', 'won', 'lost'];

// GET /api/admin/messages?status=new&type=contact — inbox list, newest first
router.get('/', async (req, res) => {
    const where = [];
    const params = [];
    if (req.query.status) { params.push(oneOf(req.query.status, STATUSES, 'status')); where.push(`status = $${params.length}`); }
    if (req.query.type) { params.push(oneOf(req.query.type, ['contact', 'project request'], 'type')); where.push(`type = $${params.length}`); }
    const { rows } = await query(
        `SELECT id, type, name, business, email, status, read_at IS NULL AS unread, created_at
         FROM messages ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
         ORDER BY created_at DESC`,
        params
    );
    res.json(rows);
});

// GET /api/admin/messages/unread-count — for "Messages (3)" in the sidebar
router.get('/unread-count', async (req, res) => {
    const { rows } = await query('SELECT count(*)::int AS n FROM messages WHERE read_at IS NULL');
    res.json({ unread: rows[0].n });
});

// GET /api/admin/messages/:id — opening a message marks it read
router.get('/:id', async (req, res) => {
    const { rows } = await query(
        'UPDATE messages SET read_at = COALESCE(read_at, now()) WHERE id = $1 RETURNING *',
        [toInt(req.params.id)]
    );
    if (!rows.length) throw notFound('Message not found');
    res.json(rows[0]);
});

// PUT /api/admin/messages/:id  { status, notes } — either or both
router.put('/:id', async (req, res) => {
    const status = req.body?.status === undefined ? null : oneOf(req.body.status, STATUSES, 'status');
    const notes = req.body?.notes === undefined ? undefined : clean(req.body.notes, 10000);
    const { rows } = await query(
        `UPDATE messages SET status = COALESCE($2, status),
                notes = CASE WHEN $3 THEN $4 ELSE notes END
         WHERE id = $1 RETURNING *`,
        [toInt(req.params.id), status, notes !== undefined, notes ?? null]
    );
    if (!rows.length) throw notFound('Message not found');
    res.json(rows[0]);
});

// DELETE /api/admin/messages/:id
router.delete('/:id', async (req, res) => {
    const { rowCount } = await query('DELETE FROM messages WHERE id = $1', [toInt(req.params.id)]);
    if (!rowCount) throw notFound('Message not found');
    res.json({ ok: true });
});

export default router;
