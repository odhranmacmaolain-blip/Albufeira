ALTER TABLE missions ADD COLUMN challengeType TEXT NOT NULL DEFAULT 'both' CHECK(challengeType IN ('everyone','individual','both'));
