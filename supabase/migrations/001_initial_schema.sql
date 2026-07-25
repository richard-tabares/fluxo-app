-- Migration: Initial schema for ProspectAI
-- Run this in your Supabase SQL editor

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Settings
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  apify_api_key TEXT,
  whatsapp_phone_id TEXT,
  whatsapp_token TEXT,
  openai_api_key TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Settings access" ON settings
  FOR ALL USING (auth.role() = 'authenticated');

-- Campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  status TEXT DEFAULT 'draft',
  apify_actor_id TEXT,
  search_config JSONB DEFAULT '{}',
  schedule_config JSONB DEFAULT '{}',
  message_template TEXT,
  ai_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Campaigns access" ON campaigns
  FOR ALL USING (auth.role() = 'authenticated');

-- Prospects (Leads)
CREATE TABLE IF NOT EXISTS prospects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  name TEXT,
  phone TEXT,
  email TEXT,
  business_name TEXT,
  address TEXT,
  website TEXT,
  source TEXT,
  source_url TEXT,
  scraped_data JSONB,
  status TEXT DEFAULT 'new',
  score INTEGER DEFAULT 0,
  tags TEXT[],
  last_contacted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_prospects_status ON prospects(status);
CREATE INDEX idx_prospects_campaign ON prospects(campaign_id);
CREATE INDEX idx_prospects_phone ON prospects(phone);

ALTER TABLE prospects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Prospects access" ON prospects
  FOR ALL USING (auth.role() = 'authenticated');

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id UUID REFERENCES prospects(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  direction TEXT,
  content TEXT NOT NULL,
  ai_generated BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending',
  wa_message_id TEXT,
  sent_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_prospect ON messages(prospect_id);
CREATE INDEX idx_messages_wa_id ON messages(wa_message_id);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Messages access" ON messages
  FOR ALL USING (auth.role() = 'authenticated');

-- Conversations (AI analysis)
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id UUID REFERENCES prospects(id) ON DELETE CASCADE UNIQUE,
  summary TEXT,
  sentiment TEXT,
  intent TEXT,
  next_action TEXT,
  ai_analysis JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Conversations access" ON conversations
  FOR ALL USING (auth.role() = 'authenticated');

-- AI Templates
CREATE TABLE IF NOT EXISTS ai_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  system_prompt TEXT,
  use_case TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE ai_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "AI templates access" ON ai_templates
  FOR ALL USING (auth.role() = 'authenticated');
