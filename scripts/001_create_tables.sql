-- Create guild_members table
CREATE TABLE IF NOT EXISTS guild_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create progress table to track all game modes
CREATE TABLE IF NOT EXISTS progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES guild_members(id) ON DELETE CASCADE,
  
  -- Journey: stored as two separate integers (chapter and stage)
  journey_chapter INTEGER DEFAULT 1 CHECK (journey_chapter >= 1 AND journey_chapter <= 76),
  journey_stage INTEGER DEFAULT 1 CHECK (journey_stage >= 1 AND journey_stage <= 60),
  
  -- Tower of Souls
  tos_level INTEGER DEFAULT 1 CHECK (tos_level >= 1 AND tos_level <= 1800),
  
  -- Tower of Night
  ton_level INTEGER DEFAULT 1 CHECK (ton_level >= 1 AND ton_level <= 300),
  
  -- Tomb levels for each race
  tomb_elf INTEGER DEFAULT 1 CHECK (tomb_elf >= 1 AND tomb_elf <= 1000),
  tomb_human INTEGER DEFAULT 1 CHECK (tomb_human >= 1 AND tomb_human <= 1000),
  tomb_horde INTEGER DEFAULT 1 CHECK (tomb_horde >= 1 AND tomb_horde <= 1000),
  tomb_ld INTEGER DEFAULT 1 CHECK (tomb_ld >= 1 AND tomb_ld <= 1000),
  tomb_undead INTEGER DEFAULT 1 CHECK (tomb_undead >= 1 AND tomb_undead <= 1000),
  
  -- Mimic scores (can reach 1 trillion each)
  mimic_white BIGINT DEFAULT 0 CHECK (mimic_white >= 0 AND mimic_white <= 1000000000000),
  mimic_red BIGINT DEFAULT 0 CHECK (mimic_red >= 0 AND mimic_red <= 1000000000000),
  mimic_green BIGINT DEFAULT 0 CHECK (mimic_green >= 0 AND mimic_green <= 1000000000000),
  mimic_black BIGINT DEFAULT 0 CHECK (mimic_black >= 0 AND mimic_black <= 1000000000000),
  mimic_blue BIGINT DEFAULT 0 CHECK (mimic_blue >= 0 AND mimic_blue <= 1000000000000),
  mimic_purple BIGINT DEFAULT 0 CHECK (mimic_purple >= 0 AND mimic_purple <= 1000000000000),
  
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Each member should have only one progress record
  UNIQUE(member_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_progress_member_id ON progress(member_id);

-- Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_progress_updated_at ON progress;
CREATE TRIGGER update_progress_updated_at
  BEFORE UPDATE ON progress
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing
INSERT INTO guild_members (name) VALUES 
  ('Saintoris'),
  ('DarkKnight'),
  ('ElvenArcher')
ON CONFLICT (name) DO NOTHING;

-- Create progress records for sample members
INSERT INTO progress (member_id, journey_chapter, journey_stage, tos_level, ton_level, tomb_elf, tomb_human, tomb_horde, tomb_ld, tomb_undead, mimic_white, mimic_red, mimic_green, mimic_black, mimic_blue, mimic_purple)
SELECT id, 1, 60, 100, 50, 100, 100, 100, 100, 100, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000
FROM guild_members
ON CONFLICT (member_id) DO NOTHING;
