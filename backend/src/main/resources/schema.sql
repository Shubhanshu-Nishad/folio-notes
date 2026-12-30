CREATE TABLE IF NOT EXISTS pocket_notes (
  id uuid PRIMARY KEY,
  notebook uuid NOT NULL,
  title varchar(120) NOT NULL,
  body text NOT NULL,
  updated timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pocket_notes_recent ON pocket_notes(notebook,updated DESC);
