ALTER TABLE trips ADD COLUMN starts TEXT;
--> statement-breakpoint
CREATE TABLE reactions(club TEXT NOT NULL,subject TEXT NOT NULL,owner TEXT NOT NULL,emoji TEXT NOT NULL,PRIMARY KEY(club,subject,owner));
