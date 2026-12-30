// Creates all tables and loads the sample data.
// Run with: npm run db:setup   (WARNING: wipes the tables first)
import { readFile } from 'node:fs/promises';
import pool from '../db.js';

const dir = new URL('../sql/', import.meta.url);
for (const file of ['schema.sql', 'seed.sql']) {
    const sql = await readFile(new URL(file, dir), 'utf8');
    await pool.query(sql);
    console.log(`ran ${file}`);
}
await pool.end();
console.log('Database ready.');
