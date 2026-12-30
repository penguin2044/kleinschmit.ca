-- Sample data so the front end has something to show.
-- Text marked "SAMPLE" is placeholder: replace it with your real content (later through the admin).

INSERT INTO site_content (key, value) VALUES
  ('site.name',             'Jesse Kleinschmit'),
  ('site.tagline',          'Full stack web dev // Winnipeg'),
  ('intro.hint',            'Click a pin on the map to explore my work.'),
  ('availability.open',     'true'),
  ('availability.open_text','Open now · Available for work'),
  ('availability.closed_text','SAMPLE: Booked up right now'),
  ('contact.phone',         '431-688-5154'),
  ('contact.email',         'jesse@kleinschmit.ca'),
  ('links.github',          'https://github.com/penguin2044'),
  ('links.linkedin',        'https://www.linkedin.com/in/jessekleinschmit/'),
  ('about.text',            'SAMPLE: A few lines about you.'),
  ('hero.line',             'Full stack developer in Winnipeg · Custom software for small businesses'),
  ('start.heading',         'Need a website or custom tools for your business?'),
  ('start.subline',         'Open for new projects · Winnipeg and remote'),
  ('call.helper',           'Rather talk than fill out a form? Just call.');

INSERT INTO site_lists (list_key, data, sort_order) VALUES
  ('services', '{"title": "\"Who''s coming in next?\"", "description": "Online booking and appointments with reminders"}', 1),
  ('services', '{"title": "\"Who''s working Saturday?\"", "description": "Staff scheduling and shift calendars"}', 2),
  ('services', '{"title": "\"Did they pay yet?\"", "description": "Invoices, deposits, Stripe or Square", "seeIn": {"label": "Handyman site", "to": "/projects"}}', 3),
  ('services', '{"title": "\"Where''s that customer''s info?\"", "description": "Customer records, job history, notes", "seeIn": {"label": "Handyman site", "to": "/projects"}}', 4),
  ('services', '{"title": "\"I spend my nights on paperwork.\"", "description": "Dashboards and automations", "seeIn": {"label": "Handyman site", "to": "/projects"}}', 5),
  ('services', '{"title": "\"I need to be found online.\"", "description": "A fast website you can edit yourself", "seeIn": {"label": "All projects", "to": "/projects"}}', 6),
  ('steps', '{"title": "Learn your business"}', 1),
  ('steps', '{"title": "Map the workflow"}', 2),
  ('steps', '{"title": "Design it together"}', 3),
  ('steps', '{"title": "Build in small pieces"}', 4),
  ('steps', '{"title": "Launch and train"}', 5),
  ('steps', '{"title": "Stay on for support"}', 6),
  ('education', '{"text": "RRC Polytech — Full Stack (2026)"}', 1),
  ('testimonials', '{"quote": "SAMPLE: Jesse sat down with me, learned how I run my jobs, and built exactly what I needed.", "name": "Client name", "business": "Business name"}', 1),
  -- Start a project form options (the "What do you need?" tiles come from your design)
  ('form_options', '{"label": "Website"}', 1),
  ('form_options', '{"label": "Booking"}', 2),
  ('form_options', '{"label": "Staff scheduling"}', 3),
  ('form_options', '{"label": "Payments"}', 4),
  ('form_options', '{"label": "Customer records"}', 5),
  ('form_options', '{"label": "Online store"}', 6),
  ('form_options', '{"label": "Inventory"}', 7),
  ('form_options', '{"label": "Invoicing"}', 8),
  ('form_options', '{"label": "Admin dashboard"}', 9),
  ('form_options', '{"label": "Reminders"}', 10),
  ('form_options', '{"label": "Reports"}', 11),
  ('form_options', '{"label": "Something custom"}', 12),
  -- SAMPLE budget + timeline choices: replace with your real ones
  ('budgets', '{"label": "SAMPLE: Under $1k"}', 1),
  ('budgets', '{"label": "SAMPLE: $1k–3k"}', 2),
  ('budgets', '{"label": "SAMPLE: $3k–5k"}', 3),
  ('budgets', '{"label": "SAMPLE: $5k+"}', 4),
  ('timelines', '{"label": "SAMPLE: ASAP"}', 1),
  ('timelines', '{"label": "SAMPLE: 1–2 months"}', 2),
  ('timelines', '{"label": "SAMPLE: Flexible"}', 3);

INSERT INTO tags (name, skills_group) VALUES
  ('React', 'Front end'), ('JavaScript', 'Front end'), ('HTML', 'Front end'),
  ('CSS', 'Front end'), ('Vite', 'Front end'),
  ('Node / Express', 'Back end'), ('PHP', 'Back end'), ('REST APIs', 'Back end'),
  ('PostgreSQL', 'Tools and databases'), ('MySQL', 'Tools and databases'),
  ('Git', 'Tools and databases'), ('Figma', 'Tools and databases');

INSERT INTO projects (slug, title, summary, status, sort_order) VALUES
  ('ecommerce-store',  'E-Commerce Store',          'SAMPLE: short summary.', 'published', 1),
  ('ace-client',       'ACE client project (NDA)',  'SAMPLE: short summary.', 'published', 2),
  ('news-blog',        'News & Blog Platform',      'SAMPLE: short summary.', 'published', 3);

INSERT INTO project_tags (project_id, tag_id)
SELECT p.id, t.id FROM projects p, tags t
WHERE (p.slug = 'ecommerce-store' AND t.name IN ('React', 'Node / Express', 'PostgreSQL'))
   OR (p.slug = 'ace-client'      AND t.name IN ('React', 'Node / Express', 'PostgreSQL'))
   OR (p.slug = 'news-blog'       AND t.name IN ('React', 'JavaScript'));
