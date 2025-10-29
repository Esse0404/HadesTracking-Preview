-- Recreate GVG tables with simple structure
-- Each player/opponent has a single stars score (0-4)
-- Stars are summed to determine battlefield winner

-- Drop existing tables first (in correct order due to foreign keys)
DROP TABLE IF EXISTS gvg_battles CASCADE;
DROP TABLE IF EXISTS gvg_fields CASCADE;
DROP TABLE IF EXISTS gvg_events CASCADE;

-- Create events table
CREATE TABLE gvg_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('upcoming', 'active', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(date)
);

-- Create fields table (5 battlefields per event)
CREATE TABLE gvg_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES gvg_events(id) ON DELETE CASCADE,
  field_number INT NOT NULL CHECK (field_number >= 1 AND field_number <= 5),
  our_player_ids UUID[] NOT NULL DEFAULT '{}',
  opponent_names TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, field_number)
);

-- Create battles table (one record per player/opponent with their stars)
CREATE TABLE gvg_battles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  field_id UUID NOT NULL REFERENCES gvg_fields(id) ON DELETE CASCADE,
  -- Either our_player_id is set (for our players) OR opponent_index is set (for opponents), but NOT both
  our_player_id UUID REFERENCES guild_members(id) ON DELETE CASCADE,
  opponent_index INT CHECK (opponent_index >= 0 AND opponent_index <= 3),
  stars INT NOT NULL DEFAULT 0 CHECK (stars >= 0 AND stars <= 4),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- Each player/opponent can only have one score record per field
  UNIQUE(field_id, our_player_id, opponent_index),
  -- Constraint: either our_player_id OR opponent_index must be set (not both, not neither)
  CONSTRAINT gvg_battles_one_player_check CHECK (
    (our_player_id IS NOT NULL AND opponent_index IS NULL) OR
    (our_player_id IS NULL AND opponent_index IS NOT NULL)
  )
);

-- Create indexes for performance
CREATE INDEX idx_gvg_fields_event_id ON gvg_fields(event_id);
CREATE INDEX idx_gvg_battles_field_id ON gvg_battles(field_id);
CREATE INDEX idx_gvg_battles_player_id ON gvg_battles(our_player_id);
CREATE INDEX idx_gvg_events_date ON gvg_events(date);
CREATE INDEX idx_gvg_events_status ON gvg_events(status);

-- Add helpful comments
COMMENT ON TABLE gvg_events IS 'Guild War events - occur every 3 days';
COMMENT ON TABLE gvg_fields IS 'Battlefields in a GVG event (5 fields total, each with 4 our players vs 4 opponents)';
COMMENT ON TABLE gvg_battles IS 'Star scores (0-4) for each player or opponent in each battlefield. Stars are summed to determine the winner.';
COMMENT ON COLUMN gvg_fields.our_player_ids IS 'Array of 4 UUIDs for our players in this battlefield';
COMMENT ON COLUMN gvg_fields.opponent_names IS 'Array of 4 opponent names (e.g., Player1, Player2, etc.)';
COMMENT ON COLUMN gvg_battles.our_player_id IS 'UUID of our player (NULL if this is an opponent record)';
COMMENT ON COLUMN gvg_battles.opponent_index IS 'Index (0-3) of opponent (NULL if this is our player record)';
COMMENT ON COLUMN gvg_battles.stars IS 'Stars earned by this player/opponent (0-4). Stars from all players are summed to determine battlefield winner.';

