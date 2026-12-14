-- Sessions: one row per browser tab session (sid from the beacon). The only place raw IP and UA live;
-- a daily job sets both to NULL after 30 days.
CREATE TABLE sessions (
  sid TEXT PRIMARY KEY,
  first_seen TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  ip TEXT,
  ua TEXT,
  country TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  tz TEXT NOT NULL DEFAULT '',
  lat REAL,
  lon REAL,
  device TEXT NOT NULL DEFAULT '' CHECK (device IN ('','mobile','tablet','desktop','bot')),
  os TEXT NOT NULL DEFAULT '',
  browser TEXT NOT NULL DEFAULT '',
  bot INTEGER NOT NULL DEFAULT 0,
  referrer TEXT NOT NULL DEFAULT '',
  landing TEXT NOT NULL DEFAULT '',
  screen TEXT NOT NULL DEFAULT '',
  lang TEXT NOT NULL DEFAULT '',
  page_views INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX sessions_last_seen ON sessions(last_seen);

-- events: SQLite cannot alter a CHECK, so rebuild the table keeping every id.
CREATE TABLE events_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK (type IN ('page_view','contact_click','contact_submit','project_click','error','admin_action')),
  path TEXT NOT NULL DEFAULT '',
  meta TEXT NOT NULL DEFAULT '{}',
  visitor_hash TEXT NOT NULL DEFAULT '',
  sid TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
INSERT INTO events_new(id, type, path, meta, visitor_hash, created_at)
  SELECT id, type, path, meta, visitor_hash, created_at FROM events;
DROP TABLE events;
ALTER TABLE events_new RENAME TO events;
CREATE INDEX events_type_created ON events(type, created_at);
CREATE INDEX events_sid_created ON events(sid, created_at);

-- customers: messages grouped by lowercased email.
CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','talking','won','closed')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
INSERT INTO customers(email, name, created_at, updated_at)
  SELECT lower(trim(c.email)),
    (SELECT c2.name FROM contacts c2 WHERE lower(trim(c2.email)) = lower(trim(c.email))
      ORDER BY c2.created_at DESC, c2.id DESC LIMIT 1),
    MIN(c.created_at), MAX(c.created_at)
  FROM contacts c GROUP BY lower(trim(c.email));
ALTER TABLE contacts ADD COLUMN customer_id INTEGER REFERENCES customers(id);
ALTER TABLE contacts ADD COLUMN sid TEXT NOT NULL DEFAULT '';
UPDATE contacts SET customer_id = (SELECT id FROM customers WHERE email = lower(trim(contacts.email)));
CREATE INDEX contacts_customer ON contacts(customer_id);
CREATE INDEX contacts_sid ON contacts(sid);

CREATE TABLE blocked_ips (
  ip TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  by TEXT NOT NULL
);
