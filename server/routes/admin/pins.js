import { Router } from 'express';
import { query } from '../../db.js';
import { badRequest, notFound } from '../../lib/errors.js';
import { clean, requireFields, toInt } from '../../lib/validate.js';

// Map pins (dragged around in Edit mode). x / y are positions on the map image.
const router = Router();

function readXY(body) {
    const x = Number(body?.x);
    const y = Number(body?.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw badRequest('x and y must be numbers');
    return [x, y];
}

router.get('/', async (req, res) => {
    const { rows } = await query('SELECT * FROM pins ORDER BY id');
    res.json(rows);
});

// POST /api/admin/pins  { place_key, x, y, map_id? }
router.post('/', async (req, res) => {
    requireFields(req.body, ['place_key']);
    const [x, y] = readXY(req.body);
    const { rows } = await query(
        'INSERT INTO pins (place_key, x, y, map_id) VALUES ($1, $2, $3, $4) RETURNING *',
        [clean(req.body.place_key, 60), x, y, clean(req.body.map_id, 40) || 'winnipeg']
    );
    res.status(201).json(rows[0]);
});

// PUT /api/admin/pins/:id  { x, y }
router.put('/:id', async (req, res) => {
    const [x, y] = readXY(req.body);
    const { rows } = await query('UPDATE pins SET x = $2, y = $3 WHERE id = $1 RETURNING *', [toInt(req.params.id), x, y]);
    if (!rows.length) throw notFound('Pin not found');
    res.json(rows[0]);
});

export default router;
