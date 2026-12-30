-- kleinschmit.ca database. Safe to re-run: it drops and recreates every table.
DROP TABLE IF EXISTS project_media, project_tags, projects, tags, media,
                     site_content, site_lists, drafts, pins, messages, admin_user, session CASCADE;

CREATE TABLE projects (
    id           SERIAL PRIMARY KEY,
    slug         TEXT UNIQUE NOT NULL,
    title        TEXT NOT NULL,
    summary      TEXT,
    problem      TEXT,
    built        TEXT,
    tech_why     TEXT,
    learned      TEXT,
    github_url   TEXT,
    website_url  TEXT,
    status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    featured     BOOLEAN NOT NULL DEFAULT false,
    sort_order   INT NOT NULL DEFAULT 0
);

CREATE TABLE media (
    id           SERIAL PRIMARY KEY,
    file_path    TEXT NOT NULL,          -- e.g. /uploads/ecommerce-main-1a2b3c4d.png
    original_name TEXT,
    mime_type    TEXT,
    size_bytes   INT,
    alt_text     TEXT,
    width        INT,
    height       INT,
    uploaded_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE project_media (
    id           SERIAL PRIMARY KEY,
    project_id   INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    media_id     INT NOT NULL REFERENCES media(id) ON DELETE CASCADE,
    role         TEXT NOT NULL DEFAULT 'thumb' CHECK (role IN ('main', 'thumb')),
    sort_order   INT NOT NULL DEFAULT 0
);

CREATE TABLE tags (
    id           SERIAL PRIMARY KEY,
    name         TEXT UNIQUE NOT NULL,
    skills_group TEXT NOT NULL  -- Front end / Back end / Tools and databases
);

CREATE TABLE project_tags (
    project_id   INT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    tag_id       INT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, tag_id)
);

-- One row per editable piece of text, e.g. key 'about.place_line'
CREATE TABLE site_content (
    key          TEXT PRIMARY KEY,
    value        TEXT,
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Edit mode: changes wait here until you press "Publish changes" (kind = 'content' or 'list')
CREATE TABLE drafts (
    kind         TEXT NOT NULL CHECK (kind IN ('content', 'list')),
    key          TEXT NOT NULL,          -- content key, or list_key for lists
    data         JSONB NOT NULL,         -- the new value / the whole new list
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (kind, key)
);

-- Repeatable items (services, steps, education, testimonials...). data holds the item's fields as JSON.
CREATE TABLE site_lists (
    id           SERIAL PRIMARY KEY,
    list_key     TEXT NOT NULL,
    data         JSONB NOT NULL,
    sort_order   INT NOT NULL DEFAULT 0
);

CREATE TABLE pins (
    id           SERIAL PRIMARY KEY,
    place_key    TEXT UNIQUE NOT NULL,
    x            DOUBLE PRECISION NOT NULL,
    y            DOUBLE PRECISION NOT NULL,
    map_id       TEXT NOT NULL DEFAULT 'winnipeg'
);

CREATE TABLE messages (
    id           SERIAL PRIMARY KEY,
    type         TEXT NOT NULL CHECK (type IN ('contact', 'project request')),
    name         TEXT NOT NULL,
    business     TEXT,
    email        TEXT NOT NULL,
    needs        TEXT[],
    budget       TEXT,
    timeline     TEXT,
    body         TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'won', 'lost')),
    notes        TEXT,
    read_at      TIMESTAMPTZ,            -- null = unread (the dot + "(n new)" count)
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE admin_user (
    id            SERIAL PRIMARY KEY,
    email         TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    totp_secret   TEXT,                  -- for the 6-digit authenticator code
    failed_attempts INT NOT NULL DEFAULT 0,
    locked_until  TIMESTAMPTZ             -- set after too many wrong passwords
);

-- Login sessions (used by express-session / connect-pg-simple)
CREATE TABLE session (
    sid    VARCHAR NOT NULL PRIMARY KEY,
    sess   JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL
);
CREATE INDEX session_expire_idx ON session (expire);
