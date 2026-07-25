-- Enable Realtime for the messages table
-- Required for real-time message updates in the UI

ALTER TABLE messages REPLICA IDENTITY FULL;

-- Add to the Supabase Realtime publication (idempotent)
-- Note: In production, also enable via Supabase Dashboard → Database → Replication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE messages;
  END IF;
END
$$;
