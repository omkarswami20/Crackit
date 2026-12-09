-- Content model: tracks > topics > questions (> test cases for coding questions).
-- All ids are stable text ids chosen in the seed files, so reseeding updates in place.

CREATE TABLE IF NOT EXISTS tracks (
  id          TEXT PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  position    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS topics (
  id          TEXT PRIMARY KEY,
  track_id    TEXT NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  slug        TEXT NOT NULL,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  position    INTEGER NOT NULL DEFAULT 0,
  UNIQUE (track_id, slug)
);

CREATE TABLE IF NOT EXISTS questions (
  id               TEXT PRIMARY KEY,
  topic_id         TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  type             TEXT NOT NULL CHECK (type IN ('flashcard', 'concept', 'coding', 'sql')),
  difficulty       TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  title            TEXT NOT NULL,
  prompt           TEXT NOT NULL,

  -- theory answers (flashcard / concept)
  short_answer     TEXT,
  answer           TEXT,
  example          TEXT,
  use_case         TEXT,
  follow_up        TEXT,

  -- coding questions
  function_name    TEXT,
  starter_code     TEXT,
  constraints      TEXT,
  approach         TEXT,
  solution_code    TEXT,
  explanation      TEXT,
  time_complexity  TEXT,
  space_complexity TEXT,

  hints            TEXT NOT NULL DEFAULT '[]',   -- JSON array of strings
  tags             TEXT NOT NULL DEFAULT '[]',   -- JSON array of strings
  meta             TEXT NOT NULL DEFAULT '{}',   -- JSON, reserved for type-specific data (e.g. SQL datasets)

  position         INTEGER NOT NULL DEFAULT 0,
  is_active        INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Blocks duplicate questions inside a topic, ignoring letter case.
CREATE UNIQUE INDEX IF NOT EXISTS uq_questions_topic_title ON questions(topic_id, title COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_questions_topic      ON questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_type       ON questions(type);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);

CREATE TABLE IF NOT EXISTS test_cases (
  id          TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  input       TEXT NOT NULL,                 -- JSON array of arguments
  expected    TEXT NOT NULL,                 -- JSON value
  is_hidden   INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1)),
  explanation TEXT,
  position    INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_test_cases_question ON test_cases(question_id);
