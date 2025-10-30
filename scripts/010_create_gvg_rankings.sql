-- Create table to track guild ranking after each GvG war
CREATE TABLE IF NOT EXISTS gvg_rankings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES gvg_events(id) ON DELETE CASCADE,
  rank INT NOT NULL CHECK (rank > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(event_id)
);

-- Helper index to quickly fetch recent rankings
CREATE INDEX IF NOT EXISTS idx_gvg_rankings_created_at ON gvg_rankings(created_at DESC);

COMMENT ON TABLE gvg_rankings IS 'Stores the guild ranking after each completed GvG event';
COMMENT ON COLUMN gvg_rankings.rank IS 'Guild ranking position after the related GvG event';

