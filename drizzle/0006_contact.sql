CREATE TABLE contact_messages (id TEXT PRIMARY KEY NOT NULL, received_at INTEGER NOT NULL, topic TEXT NOT NULL, reply_email TEXT NOT NULL, message TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX contact_date ON contact_messages(received_at);
