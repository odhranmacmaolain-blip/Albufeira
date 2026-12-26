CREATE TABLE clubs (key TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE members (club TEXT NOT NULL REFERENCES clubs(key), nick TEXT NOT NULL, label TEXT NOT NULL, PRIMARY KEY(club,nick));
--> statement-breakpoint
CREATE TABLE missions (id INTEGER PRIMARY KEY, club TEXT NOT NULL REFERENCES clubs(key), author TEXT NOT NULL, mission TEXT NOT NULL, shared INTEGER NOT NULL DEFAULT 0, UNIQUE(club,mission));
--> statement-breakpoint
CREATE INDEX public_feed ON missions(shared,id);
