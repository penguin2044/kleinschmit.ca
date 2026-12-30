import pg from 'pg';

// One shared connection pool. It reads PGHOST, PGUSER, PGPASSWORD etc. from .env
const pool = new pg.Pool();

export const query = (text, params) => pool.query(text, params);

// Runs several queries as one all-or-nothing change.
//   await transaction(async (db) => { await db.query(...); await db.query(...); });
export async function transaction(work) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await work(client);
        await client.query('COMMIT');
        return result;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

export default pool;
