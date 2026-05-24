-- Chronos SQLite Schema
-- Auto-executed on first launch via PHP

PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

-- Contacts
CREATE TABLE IF NOT EXISTS contacts (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    first      TEXT    NOT NULL,
    last       TEXT    NOT NULL,
    role       TEXT    DEFAULT NULL,
    email      TEXT    DEFAULT NULL,
    phone      TEXT    DEFAULT NULL,
    category   TEXT    NOT NULL DEFAULT 'Other',
    color      TEXT    NOT NULL DEFAULT '#7c6af7',
    notes      TEXT    DEFAULT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id  INTEGER DEFAULT NULL,
    title       TEXT    NOT NULL,
    notes       TEXT    DEFAULT NULL,
    due_date    TEXT    DEFAULT NULL,
    priority    TEXT    NOT NULL DEFAULT 'medium',
    category    TEXT    NOT NULL DEFAULT 'General',
    done        INTEGER NOT NULL DEFAULT 0,
    done_at     TEXT    DEFAULT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE SET NULL
);

-- Events
CREATE TABLE IF NOT EXISTS events (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id  INTEGER DEFAULT NULL,
    finance_id  INTEGER DEFAULT NULL,
    title       TEXT    NOT NULL,
    notes       TEXT    DEFAULT NULL,
    event_date  TEXT    NOT NULL,
    start_time  TEXT    DEFAULT NULL,
    end_time    TEXT    DEFAULT NULL,
    color       TEXT    NOT NULL DEFAULT '#7c6af7',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE SET NULL
);

-- Notes / Diary
CREATE TABLE IF NOT EXISTS notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    content    TEXT    NOT NULL,
    mood       TEXT    DEFAULT NULL,
    tags       TEXT    DEFAULT NULL,
    entry_date TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Finance
CREATE TABLE IF NOT EXISTS finance (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id  INTEGER DEFAULT NULL,
    description TEXT    NOT NULL,
    amount      REAL    NOT NULL DEFAULT 0.00,
    type        TEXT    NOT NULL DEFAULT 'expense',
    status      TEXT    NOT NULL DEFAULT 'paid',
    trans_date  TEXT    NOT NULL,
    notes       TEXT    DEFAULT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE SET NULL
);

-- Files
CREATE TABLE IF NOT EXISTS files (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    size       TEXT    DEFAULT NULL,
    linked_to  TEXT    DEFAULT NULL,
    added_date TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Reminders
CREATE TABLE IF NOT EXISTS reminders (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    notes       TEXT    DEFAULT NULL,
    remind_date TEXT    DEFAULT NULL,
    remind_time TEXT    DEFAULT NULL,
    linked      TEXT    DEFAULT NULL,
    done        INTEGER NOT NULL DEFAULT 0,
    done_at     TEXT    DEFAULT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Settings
CREATE TABLE IF NOT EXISTS settings (
    key        TEXT PRIMARY KEY,
    value      TEXT DEFAULT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Default settings
INSERT OR IGNORE INTO settings (key, value) VALUES
    ('theme',          'dark'),
    ('default_module', 'dashboard'),
    ('timezone',       'UTC');
