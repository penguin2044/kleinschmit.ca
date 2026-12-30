// Runs automatically before `npm run dev` (npm runs "predev" first).
// Gets everything ready so one command starts the whole site:
//   1. installs packages if they're missing or out of date
//   2. creates the database + tables if they don't exist yet
//   3. asks you to make your admin login if there isn't one
import { execSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';

// if a step fails, its own message is already printed; just stop quietly
const run = (cmd) => {
    try { execSync(cmd, { stdio: 'inherit' }); } catch { process.exit(1); }
};

// package.json newer than the last install = someone added a package
function needsInstall(dir) {
    const lock = `${dir}/node_modules/.package-lock.json`;
    if (!existsSync(lock)) return true;
    return statSync(`${dir}/package.json`).mtimeMs > statSync(lock).mtimeMs;
}

if (needsInstall('.')) { console.log('\n> Installing site packages...'); run('npm install'); }
if (needsInstall('server')) { console.log('\n> Installing server packages...'); run('npm install --prefix server'); }

if (!existsSync('server/.env')) {
    console.error('\n! server/.env is missing. Copy server/.env.example to server/.env, add your Postgres password, then run npm run dev again.\n');
    process.exit(1);
}

// checks the database (and makes the admin login if needed)
run('npm --prefix server run --silent db:check');
