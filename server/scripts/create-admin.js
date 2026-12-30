// Creates (or resets) your admin login and sets up the 6-digit authenticator code.
// Run with: npm run admin:create
import readline from 'node:readline/promises';
import bcrypt from 'bcryptjs';
import { generateSecret, generateURI } from 'otplib';
import qrcode from 'qrcode-terminal';
import pool from '../db.js';

// Asks one question at a time (works when typing, and when input is piped in)
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
async function ask(question) {
    process.stdout.write(question);
    const { value = '' } = await lines.next();
    return value;
}
const email = (await ask('Admin email: ')).trim().toLowerCase();
const password = await ask('Password (12+ characters): ');
rl.close();

if (!email.includes('@')) throw new Error('That is not an email');
if (password.length < 12) throw new Error('Use at least 12 characters');

const hash = await bcrypt.hash(password, 12);
const secret = generateSecret();

await pool.query(
    `INSERT INTO admin_user (email, password_hash, totp_secret) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET password_hash = $2, totp_secret = $3, failed_attempts = 0, locked_until = NULL`,
    [email, hash, secret]
);
await pool.end();

const uri = generateURI({ secret, label: email, issuer: 'kleinschmit.ca' });
console.log('\nAdmin saved. Scan this with Google Authenticator / Authy / 1Password:\n');
qrcode.generate(uri, { small: true });
console.log(`\nCan't scan? Enter this key by hand: ${secret}\n`);
