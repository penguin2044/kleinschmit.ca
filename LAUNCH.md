# Putting kleinschmit.ca live on WHC

One Node app serves everything: the API, your uploads and the built React site.

## Before you start (on your PC)

1. `npm run build`. This makes the `dist/` folder, which is the finished site.
2. Commit and push to GitHub. `server/.env` is never committed, and that's on purpose.

## 1. Make the database (cPanel → PostgreSQL Databases)

1. Create a database, for example `kleinschmit`. cPanel adds your username in front: `youruser_kleinschmit`.
2. Create a user with a strong password, then **add the user to the database** with all privileges.
3. Write down the full database name, user name and password.

> If your plan only lists **MySQL** and has no PostgreSQL option, stop here and ask WHC support to turn PostgreSQL on. The site needs Postgres.

## 2. Get the code onto the server (SSH)

```bash
cd ~
git clone https://github.com/penguin2044/<your-repo>.git kleinschmit.ca-app
cd kleinschmit.ca-app
```

The `dist/` folder isn't in git. Either build it on the server (`npm install && npm run build`), or upload the one you built with cPanel File Manager into `kleinschmit.ca-app/dist`.

## 3. Make `server/.env` on the server

```bash
cp server/.env.example server/.env
nano server/.env
```

Fill it in:

```
NODE_ENV=production
PGHOST=localhost
PGPORT=5432
PGDATABASE=youruser_kleinschmit
PGUSER=youruser_dbuser
PGPASSWORD=the-db-password
SESSION_SECRET=paste-a-long-random-string-here
SITE_URL=https://kleinschmit.ca

# emails (cPanel → Email Accounts → make jesse@kleinschmit.ca, then "Connect Devices" shows these)
SMTP_HOST=mail.kleinschmit.ca
SMTP_PORT=465
SMTP_USER=jesse@kleinschmit.ca
SMTP_PASS=the-email-password
ALERT_EMAIL=jesse@kleinschmit.ca
```

For `SESSION_SECRET`, run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and paste what it prints.

## 4. Set up the Node app (cPanel → Setup Node.js App → Create Application)

| Field | Value |
|---|---|
| Node.js version | **22** (or 20.12 or newer) |
| Application mode | Production |
| Application root | `kleinschmit.ca-app/server` |
| Application URL | `kleinschmit.ca` |
| Application startup file | `index.js` |

Click **Create**. Then, still on that page, click **Run NPM Install**. That installs the server's packages.

## 5. Tables, sample content and your admin login (SSH)

cPanel shows a "source …/activate" command at the top of the app page. Run it first, so `node` and `npm` point at the app's Node version. Then:

```bash
cd ~/kleinschmit.ca-app/server
npm run db:setup       # makes the tables + sample content (ONLY the first time: it wipes them)
npm run admin:create   # your email + password, then scan the QR code with your authenticator app
```

## 6. Start it

Back in **Setup Node.js App**, click **Restart**. Open https://kleinschmit.ca, then https://kleinschmit.ca/admin/login.

Turn on HTTPS if it isn't on yet (cPanel → SSL/TLS Status → Run AutoSSL). The login only works over https.

## Updating the site later

```bash
cd ~/kleinschmit.ca-app
git pull
npm install && npm run build      # new front-end
cd server && npm install          # only if server packages changed
```

Then click **Restart** in Setup Node.js App. Never run `db:setup` again on the live site, because it would wipe your content.

## Backups

- **Database:** cPanel → Backup → download a PostgreSQL database backup now and then.
- **Uploads:** your images live in `server/uploads/`. Download that folder too.
