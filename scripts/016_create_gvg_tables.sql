-- Create GVG (Guild War) tables for tracking battles
CREATE TABLE IF NOT EXISTS gvg_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(date)
);

CREATE TABLE IF NOT EXISTS gvg_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES gvg_events(id) ON DELETE CASCADE,
  field_number INT NOT NULL CHECK (field_number >= 1 AND field_number <= 5),
  our_player_ids UUID[] NOT NULL DEFAULT '{}',
  opponent_names TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, field_number)
);

CREATE TABLE IF NOT EXISTS gvg_battles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  field_id UUID NOT NULL REFERENCES gvg_fields(id) ON DELETE CASCADE,
  -- For our players: our_player_id is set, opponent_index is NULL
  -- For opponents: our_player_id is NULL, opponent_index is set (0-3)
  our_player_id UUID REFERENCES guild_members(id) ON DELETE CASCADE,
  opponent_index INT CHECK (opponent_index >= 0 AND opponent_index <= 3),
  stars INT NOT NULL DEFAULT 0 CHECK (stars >= 0 AND stars <= 4),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- Ensure each player/opponent has only one score record per field
  -- Note: NULL values in UNIQUE constraints are considered distinct in PostgreSQL
  UNIQUE(field_id, our_player_id, opponent_index),
  -- Ensure either our_player_id OR opponent_index is set (but NOT both, and NOT neither)
  CONSTRAINT gvg_battles_player_or_opponent_check CHECK (
    (our_player_id IS NOT NULL AND opponent_index IS NULL) OR
    (our_player_id IS NULL AND opponent_index IS NOT NULL)
  )
);

-- Create indexes for faster queries
CREATE INDEX idx_gvg_fields_event_id ON gvg_fields(event_id);
CREATE INDEX idx_gvg_battles_field_id ON gvg_battles(field_id);
CREATE INDEX idx_gvg_battles_player_id ON gvg_battles(our_player_id);
CREATE INDEX idx_gvg_events_date ON gvg_events(date);
CREATE INDEX idx_gvg_events_status ON gvg_events(status);

-- Add comments
COMMENT ON TABLE gvg_events IS 'Guild War events - occur every 3 days';
COMMENT ON TABLE gvg_fields IS 'Battlefields in a GVG event (5 fields total)';
COMMENT ON TABLE gvg_battles IS 'Star scores for each player (our players or opponents) in each field';
COMMENT ON COLUMN gvg_fields.our_player_ids IS 'Array of 4 UUIDs for our players in this field';
COMMENT ON COLUMN gvg_fields.opponent_names IS 'Array of 4 opponent names (e.g., Player1, Player2, etc.)';
COMMENT ON COLUMN gvg_battles.opponent_index IS 'Index (0-3) indicating which opponent this score belongs to (NULL if our_player_id is set)';
COMMENT ON COLUMN gvg_battles.stars IS 'Stars earned by this player/opponent (0-4)';

