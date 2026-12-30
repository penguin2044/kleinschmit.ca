// Called by `npm run dev` before starting. Safe to run every time:
// it only builds the database when it's missing, and never wipes data.
import { readFile } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import readline from 'node:readline/promises';
import pg from 'pg';

const dbName = process.env.PGDATABASE;
let pool = new pg.Pool();

try {
    await pool.query('SELECT 1');
} catch (err) {
    if (err.code !== '3D000') { // 3D000 = database doesn't exist
        console.error(`\n! Can't reach Postgres: ${err.message}\n  Is Postgres running, and is the password in server/.env right?\n`);
        process.exit(1);
    }
    // make the database using the default "postgres" one
    console.log(`> Creating database "${dbName}"...`);
    const admin = new pg.Client({ database: 'postgres' });
    await admin.connect();
    await admin.query(`CREATE DATABASE "${dbName.replace(/"/g, '')}"`);
    await admin.end();
    await pool.end();
    pool = new pg.Pool();
}

const { rows } = await pool.query("SELECT to_regclass('public.projects') AS t");
if (!rows[0].t) {
    console.log('> Setting up tables and sample content...');
    for (const file of ['schema.sql', 'seed.sql']) {
        await pool.query(await readFile(new URL(`../sql/${file}`, import.meta.url), 'utf8'));
    }
}

const admins = await pool.query('SELECT count(*)::int AS n FROM admin_user');
await pool.end();

if (admins.rows[0].n === 0) {
    console.log('\n> No admin login yet. Let\'s make one (you only do this once).');
    execSync('node --env-file=.env scripts/create-admin.js', { stdio: 'inherit' });
    // wait here, because the site starting up clears the screen (and the QR code with it)
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    await rl.question('Scan the QR code with your authenticator app, then press Enter to start the site...');
    rl.close();
}
console.log('> Database ready.\n');
