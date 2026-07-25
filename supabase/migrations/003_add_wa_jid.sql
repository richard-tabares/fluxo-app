ALTER TABLE prospects ADD COLUMN IF NOT EXISTS wa_jid TEXT;
CREATE INDEX IF NOT EXISTS idx_prospects_wa_jid ON prospects(wa_jid);
