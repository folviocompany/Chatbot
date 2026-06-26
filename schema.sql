-- Run this in the Neon SQL Editor before starting the app

CREATE TABLE IF NOT EXISTS businesses (
  id            SERIAL PRIMARY KEY,
  public_id     VARCHAR(12) UNIQUE NOT NULL,
  name          VARCHAR(255) NOT NULL,
  segment       VARCHAR(100),
  city          VARCHAR(100),
  phone         VARCHAR(50),
  whatsapp      VARCHAR(50),
  address       TEXT,
  hours         TEXT,
  services      TEXT,
  faqs          TEXT,
  widget_mode   VARCHAR(10)  DEFAULT 'flow',
  widget_color  VARCHAR(7)   DEFAULT '#1D9E75',
  widget_name   VARCHAR(100) DEFAULT 'Assistente',
  plan          VARCHAR(20)  DEFAULT 'starter',
  ai_msgs_used  INTEGER      DEFAULT 0,
  ai_msgs_reset DATE         DEFAULT CURRENT_DATE,
  owner_email   VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ  DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flow_trees (
  id          SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
  tree        TEXT NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id)
);

CREATE TABLE IF NOT EXISTS conversations (
  id          SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
  session_id  VARCHAR(64) NOT NULL,
  messages    TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_businesses_public_id ON businesses(public_id);
CREATE INDEX IF NOT EXISTS idx_conversations_business ON conversations(business_id);
CREATE INDEX IF NOT EXISTS idx_conversations_session  ON conversations(session_id);
