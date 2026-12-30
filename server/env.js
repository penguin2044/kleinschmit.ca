// Loads server/.env into process.env. Imported first by index.js, so it works
// even when the host starts "node index.js" itself (WHC cPanel / Passenger)
// without the --env-file flag. Settings already set by the host win.
import { existsSync } from 'node:fs';

const file = new URL('.env', import.meta.url);
if (existsSync(file)) process.loadEnvFile(file);
