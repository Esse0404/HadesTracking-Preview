-- Track per-mimic ranking results for each mimic event
CREATE TABLE IF NOT EXISTS mimic_event_rankings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES mimic_events(id) ON DELETE CASCADE,
  mimic_name TEXT NOT NULL,
  rank INT NOT NULL CHECK (rank > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(event_id, mimic_name)
);

CREATE INDEX IF NOT EXISTS idx_mimic_event_rankings_event_created
  ON mimic_event_rankings(event_id, created_at DESC);

COMMENT ON TABLE mimic_event_rankings IS 'Stores ranking outcome for each mimic within an event';
COMMENT ON COLUMN mimic_event_rankings.rank IS 'Ranking position achieved for this mimic in the event';

