CREATE TABLE assignments(club TEXT NOT NULL,day TEXT NOT NULL,owner TEXT NOT NULL,device TEXT NOT NULL,mission TEXT NOT NULL,PRIMARY KEY(club,day,owner));
--> statement-breakpoint
CREATE TABLE completions(club TEXT NOT NULL,day TEXT NOT NULL,owner TEXT NOT NULL,kind TEXT NOT NULL,PRIMARY KEY(club,day,owner,kind));
--> statement-breakpoint
CREATE TABLE evidence(id TEXT PRIMARY KEY NOT NULL,club TEXT NOT NULL,owner TEXT NOT NULL,mission TEXT NOT NULL,media TEXT NOT NULL,created INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX evidence_club ON evidence(club,created);
--> statement-breakpoint
CREATE TABLE verdicts(proof TEXT NOT NULL,owner TEXT NOT NULL,value INTEGER NOT NULL,PRIMARY KEY(proof,owner));
--> statement-breakpoint
CREATE TABLE packs(id TEXT PRIMARY KEY NOT NULL,club TEXT NOT NULL,owner TEXT NOT NULL,title TEXT NOT NULL,items TEXT NOT NULL,created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE ratings(item TEXT NOT NULL,voter TEXT NOT NULL,value INTEGER NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(item,voter));
