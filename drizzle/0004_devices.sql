CREATE TABLE devices (id TEXT PRIMARY KEY NOT NULL, club TEXT NOT NULL REFERENCES clubs(key), nick TEXT NOT NULL, admin INTEGER NOT NULL, expires INTEGER NOT NULL, invite TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX devices_expiry ON devices(expires);
