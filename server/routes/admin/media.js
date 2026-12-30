import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { imageSize } from 'image-size';
import { query } from '../../db.js';
import { badRequest, HttpError, notFound } from '../../lib/errors.js';
import { clean, toInt } from '../../lib/validate.js';
import { upload, UPLOAD_DIR } from '../../middleware/upload.js';

const router = Router();

// GET /api/admin/media — the Media page. used_in = project titles using each file
router.get('/', async (req, res) => {
    const { rows } = await query(
        `SELECT m.*, COALESCE(array_agg(DISTINCT p.title) FILTER (WHERE p.id IS NOT NULL), '{}') AS used_in
         FROM media m
         LEFT JOIN project_media pm ON pm.media_id = m.id
         LEFT JOIN projects p ON p.id = pm.project_id
         GROUP BY m.id ORDER BY m.uploaded_at DESC`
    );
    res.json(rows);
});

// POST /api/admin/media — upload. Form fields: file, alt_text
router.post('/', upload.single('file'), async (req, res) => {
    if (!req.file) throw badRequest('Choose a file to upload');
    const altText = clean(req.body.alt_text, 300);
    const isImage = req.file.mimetype.startsWith('image/');
    if (isImage && !altText) {
        await fs.unlink(req.file.path).catch(() => {});
        throw badRequest('Add alt text (describe the image for screen readers)');
    }

    let width = null;
    let height = null;
    if (isImage && req.file.mimetype !== 'image/svg+xml') {
        try {
            const size = imageSize(await fs.readFile(req.file.path));
            width = size.width;
            height = size.height;
        } catch {
            /* size is nice-to-have, skip if it can't be read */
        }
    }

    const { rows } = await query(
        `INSERT INTO media (file_path, original_name, mime_type, size_bytes, alt_text, width, height)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [`/uploads/${req.file.filename}`, req.file.originalname, req.file.mimetype, req.file.size, altText, width, height]
    );
    res.status(201).json(rows[0]);
});

// PUT /api/admin/media/:id  { alt_text }
router.put('/:id', async (req, res) => {
    const { rows } = await query('UPDATE media SET alt_text = $2 WHERE id = $1 RETURNING *', [toInt(req.params.id), clean(req.body?.alt_text, 300)]);
    if (!rows.length) throw notFound('File not found');
    res.json(rows[0]);
});

// DELETE /api/admin/media/:id — refuses if a project still uses it (add ?force=1 to delete anyway)
router.delete('/:id', async (req, res) => {
    const id = toInt(req.params.id);
    const { rows } = await query('SELECT file_path FROM media WHERE id = $1', [id]);
    if (!rows.length) throw notFound('File not found');

    const used = await query('SELECT count(*)::int AS n FROM project_media WHERE media_id = $1', [id]);
    if (used.rows[0].n > 0 && req.query.force !== '1') {
        throw new HttpError(409, `Used by ${used.rows[0].n} project${used.rows[0].n === 1 ? '' : 's'}. Remove it there first.`);
    }

    await query('DELETE FROM media WHERE id = $1', [id]);
    // only ever delete inside the uploads folder
    const file = path.join(UPLOAD_DIR, path.basename(rows[0].file_path));
    await fs.unlink(file).catch(() => {});
    res.json({ ok: true });
});

export default router;
