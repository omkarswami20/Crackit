-- Per-user learning state: one row per user and question.
-- Holds the spaced repetition schedule (SM-2 style) and grading attempts.

CREATE TABLE IF NOT EXISTS user_progress (
  user_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id    TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status         TEXT NOT NULL DEFAULT 'seen' CHECK (status IN ('seen', 'learning', 'mastered', 'solved')),
  attempts       INTEGER NOT NULL DEFAULT 0,
  reps           INTEGER NOT NULL DEFAULT 0,          -- successful reviews in a row
  ease           REAL NOT NULL DEFAULT 2.5,
  interval_days  INTEGER NOT NULL DEFAULT 0,
  due_at         TEXT,                                -- next review date (YYYY-MM-DD)
  last_rating    TEXT,
  last_result    TEXT,                                -- JSON summary of the last grading run
  solved_at      TEXT,
  updated_at     TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_user_progress_due ON user_progress(user_id, due_at);

-- One row per user per day they did something. Streaks are computed from this.
CREATE TABLE IF NOT EXISTS user_activity (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     TEXT NOT NULL,                              -- YYYY-MM-DD (UTC)
  count   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
