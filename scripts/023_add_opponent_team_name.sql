-- Add opponent_team_name column to gvg_events table
-- Name will be stored in lowercase for case-insensitive comparison

ALTER TABLE gvg_events 
ADD COLUMN IF NOT EXISTS opponent_team_name TEXT;

-- Create index for case-insensitive searches (we store lowercase, so regular index is fine)
CREATE INDEX IF NOT EXISTS idx_gvg_events_opponent_team_name ON gvg_events(LOWER(opponent_team_name));

-- Add comment
COMMENT ON COLUMN gvg_events.opponent_team_name IS 'Name of the opponent team (stored in lowercase for case-insensitive comparison)';

