-- Create mimic_events table
CREATE TABLE IF NOT EXISTS mimic_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mimic1 VARCHAR(20) NOT NULL,
  mimic2 VARCHAR(20) NOT NULL,
  mimic3 VARCHAR(20) NOT NULL,
  date_start DATE NOT NULL,
  date_end DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create mimic_event_scores table
CREATE TABLE IF NOT EXISTS mimic_event_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES mimic_events(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES guild_members(id) ON DELETE CASCADE,
  day INTEGER NOT NULL CHECK (day >= 1 AND day <= 7),
  mimic_name VARCHAR(20) NOT NULL,
  score BIGINT NOT NULL CHECK (score >= 0),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(event_id, member_id, day, mimic_name)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_mimic_event_scores_event_id ON mimic_event_scores(event_id);
CREATE INDEX IF NOT EXISTS idx_mimic_event_scores_member_id ON mimic_event_scores(member_id);
CREATE INDEX IF NOT EXISTS idx_mimic_event_scores_event_member ON mimic_event_scores(event_id, member_id);

COMMENT ON TABLE mimic_events IS 'Stores mimic events with rotation and dates';
COMMENT ON TABLE mimic_event_scores IS 'Stores daily scores for each player in each mimic event';

