CREATE TABLE archives (id TEXT PRIMARY KEY NOT NULL, club TEXT NOT NULL REFERENCES clubs(key), saved_at INTEGER NOT NULL, snapshot TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX archive_group ON archives(club,saved_at DESC);
