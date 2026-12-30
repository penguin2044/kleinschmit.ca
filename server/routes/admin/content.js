import { Router } from 'express';
import { query, transaction } from '../../db.js';
import { badRequest } from '../../lib/errors.js';
import { clean } from '../../lib/validate.js';

// Site text (site_content) + repeatable lists (site_lists).
// Two ways to save:
//   1. Site content pages (Save button)  -> PUT /content/:key, PUT /lists/:listKey  (live right away)
//   2. Edit mode on the live site        -> PUT /drafts/...  then POST /publish (or POST /discard)
const router = Router();

const KEY = /^[a-z0-9_.-]{1,80}$/i;
function checkKey(key) {
    if (!KEY.test(key)) throw badRequest('Bad key');
    return key;
}
function readItems(body) {
    if (!Array.isArray(body?.items)) throw badRequest('items must be a list');
    if (body.items.some((i) => typeof i !== 'object' || i === null || Array.isArray(i))) throw badRequest('each item must be an object');
    return body.items;
}

async function writeContent(db, key, value) {
    await db.query(
        `INSERT INTO site_content (key, value, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [key, clean(value, 20000)]
    );
}
async function writeList(db, listKey, items) {
    await db.query('DELETE FROM site_lists WHERE list_key = $1', [listKey]);
    for (const [i, item] of items.entries()) {
        await db.query('INSERT INTO site_lists (list_key, data, sort_order) VALUES ($1, $2, $3)', [listKey, item, i + 1]);
    }
}

// GET /api/admin/content — everything, plus any unpublished drafts
router.get('/content', async (req, res) => {
    const [content, lists, drafts] = await Promise.all([
        query('SELECT key, value, updated_at FROM site_content ORDER BY key'),
        query('SELECT list_key, data FROM site_lists ORDER BY list_key, sort_order'),
        query('SELECT kind, key, data, updated_at FROM drafts ORDER BY updated_at'),
    ]);
    const grouped = {};
    for (const r of lists.rows) (grouped[r.list_key] ??= []).push(r.data);
    res.json({
        content: Object.fromEntries(content.rows.map((r) => [r.key, r.value])),
        updated: Object.fromEntries(content.rows.map((r) => [r.key, r.updated_at])),
        lists: grouped,
        drafts: drafts.rows,
    });
});

// PUT /api/admin/content/:key  { value }
router.put('/content/:key', async (req, res) => {
    await writeContent({ query }, checkKey(req.params.key), req.body?.value);
    res.json({ ok: true });
});

// PUT /api/admin/content  { "about.text": "...", "site.tagline": "..." } — save a whole page at once
router.put('/content', async (req, res) => {
    const entries = Object.entries(req.body || {});
    if (!entries.length) throw badRequest('Nothing to save');
    await transaction(async (db) => {
        for (const [key, value] of entries) await writeContent(db, checkKey(key), value);
    });
    res.json({ ok: true });
});

// PUT /api/admin/lists/:listKey  { items: [...] } — replaces the whole list in this order
router.put('/lists/:listKey', async (req, res) => {
    const listKey = checkKey(req.params.listKey);
    const items = readItems(req.body);
    await transaction((db) => writeList(db, listKey, items));
    res.json({ ok: true });
});

// ---- Edit mode drafts ----

// PUT /api/admin/drafts/content/:key  { value }
router.put('/drafts/content/:key', async (req, res) => {
    await query(
        `INSERT INTO drafts (kind, key, data) VALUES ('content', $1, $2)
         ON CONFLICT (kind, key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
        [checkKey(req.params.key), JSON.stringify(req.body?.value ?? null)]
    );
    res.json({ ok: true });
});

// PUT /api/admin/drafts/lists/:listKey  { items: [...] }
router.put('/drafts/lists/:listKey', async (req, res) => {
    const items = readItems(req.body);
    await query(
        `INSERT INTO drafts (kind, key, data) VALUES ('list', $1, $2)
         ON CONFLICT (kind, key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
        [checkKey(req.params.listKey), JSON.stringify(items)]
    );
    res.json({ ok: true });
});

// POST /api/admin/publish — "Publish changes": every draft goes live together
router.post('/publish', async (req, res) => {
    const count = await transaction(async (db) => {
        const { rows } = await db.query('SELECT kind, key, data FROM drafts');
        for (const d of rows) {
            if (d.kind === 'content') await writeContent(db, d.key, d.data);
            else await writeList(db, d.key, d.data);
        }
        await db.query('DELETE FROM drafts');
        return rows.length;
    });
    res.json({ ok: true, published: count });
});

// POST /api/admin/discard — "Discard": throw the drafts away
router.post('/discard', async (req, res) => {
    const { rowCount } = await query('DELETE FROM drafts');
    res.json({ ok: true, discarded: rowCount });
});

export default router;
