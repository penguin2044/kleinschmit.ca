# kleinschmit.ca API

Express 5 + PostgreSQL backend for the site and the admin.

```
server/
  index.js            app setup: security headers, sessions, routes, error handler
  db.js               Postgres pool + transaction() helper
  lib/                errors, input checks, email alerts
  middleware/         login check, rate limits, file uploads
  routes/public.js    what visitors use (read-only + the 2 forms)
  routes/auth.js      login, 2-step code, logout
  routes/admin/       everything the admin can change
  sql/                schema.sql (tables) + seed.sql (sample data)
  scripts/            setup-db.js, create-admin.js
  uploads/            uploaded images (not in git)
```

## First time
1. PostgreSQL running + a database called `kleinschmit` (pgAdmin).
2. From the project root:
   ```
   npm install
   npm install --prefix server
   copy server\.env.example server\.env     (fill in your Postgres password)
   npm run db:setup                         (WARNING: wipes and recreates every table)
   npm run admin:create --prefix server     (your login + scan the QR code with an authenticator app)
   ```
3. `npm run dev` from the project root runs React (5173) and the API (3001) together.

## Public routes
| Route | What it does |
|---|---|
| GET /api/health | Is the server up? |
| GET /api/content | All site text, lists (services, steps…), pins |
| GET /api/projects | Published projects with tags + cover |
| GET /api/projects/:slug | One project with its gallery |
| GET /api/tags | Skills grouped, with project counts |
| GET /api/search?q= | Matching skills + projects |
| POST /api/contact | Contact form → messages + email alert |
| POST /api/project-request | Start a project form → messages + email alert |

Forms: max 5 per 10 minutes per visitor, hidden `website` honeypot field for bots.

## Login
| Route | What it does |
|---|---|
| POST /api/admin/login `{email, password}` | Step 1. Replies `{needsCode: true}` |
| POST /api/admin/2fa `{code}` | Step 2, the 6-digit code |
| POST /api/admin/logout | Log out |
| GET /api/admin/me | `{loggedIn, email, unread}` |

5 wrong passwords locks the account for 15 minutes. Sessions live in Postgres, cookie is httpOnly, 7 days.

## Admin routes (must be logged in)
| Route | What it does |
|---|---|
| GET / POST /api/admin/projects | List all (drafts too) / add |
| GET / PUT / DELETE /api/admin/projects/:id | One project (body: title, summary, problem, built, tech_why, learned, github_url, website_url, status, featured, tags: [ids], media: [{media_id, role}]) |
| PUT /api/admin/projects/order `{ids: [...]}` | Save drag-and-drop order |
| GET /api/admin/content | All text + lists + unpublished drafts |
| PUT /api/admin/content/:key `{value}` | Save one text (live) |
| PUT /api/admin/content `{key: value, ...}` | Save a whole Site content page (live) |
| PUT /api/admin/lists/:listKey `{items: [...]}` | Replace a list (services, steps, education, testimonials, form_options, budgets, timelines) |
| PUT /api/admin/drafts/content/:key, PUT /api/admin/drafts/lists/:listKey | Edit mode: save as draft |
| POST /api/admin/publish, POST /api/admin/discard | Edit mode: Publish changes / Discard |
| GET / POST /api/admin/media | List / upload (`file` + `alt_text`, images or PDF, 10 MB max) |
| PUT / DELETE /api/admin/media/:id | Alt text / delete (409 if a project uses it, `?force=1` to delete anyway) |
| GET / POST /api/admin/tags, PUT / DELETE /api/admin/tags/:id | Tags page |
| GET /api/admin/messages?status=&type= | Inbox |
| GET /api/admin/messages/unread-count | For "Messages (3)" |
| GET / PUT / DELETE /api/admin/messages/:id | Open (marks read) / status + notes / delete |
| GET / POST /api/admin/pins, PUT /api/admin/pins/:id | Map pins |

## Going live (WHC)
Set `NODE_ENV=production` and a long random `SESSION_SECRET` in `.env`, run `npm run build` in the project root, and point the cPanel Node app at `server/index.js`. In production the same server also hands out the built React site.
