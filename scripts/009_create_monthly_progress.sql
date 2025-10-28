-- Create monthly_progress table for tracking historical monthly progress
CREATE TABLE IF NOT EXISTS monthly_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES guild_members(id) ON DELETE CASCADE,
  year INT NOT NULL,
  month INT NOT NULL CHECK (month >= 1 AND month <= 12),
  
  -- Journey Progress
  journey_chapter INT DEFAULT 1,
  journey_stage INT DEFAULT 1,
  
  -- Towers
  tos_level INT DEFAULT 1,
  ton_level INT DEFAULT 1,
  
  -- GvG Power
  power INT DEFAULT 0,
  
  -- Tombs (all races)
  tomb_elf INT DEFAULT 0,
  tomb_human INT DEFAULT 0,
  tomb_horde INT DEFAULT 0,
  tomb_ld INT DEFAULT 0,
  tomb_undead INT DEFAULT 0,
  
  -- Relics - JSON format: {"agility": [1,2,3,4], "intelligence": [1,2,3,4], "strength": [1,2,3,4]}
  relics JSONB DEFAULT '{"agility": [0,0,0,0], "intelligence": [0,0,0,0], "strength": [0,0,0,0]}'::jsonb,
  
  -- Books
  book_progress NUMERIC(5,2) DEFAULT 0,
  book2_progress NUMERIC(5,2) DEFAULT 0,
  book3_progress NUMERIC(5,2) DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure one entry per member per month per year
  UNIQUE(member_id, year, month)
);

-- Create index for faster queries
CREATE INDEX idx_monthly_progress_member_year_month ON monthly_progress(member_id, year, month);
CREATE INDEX idx_monthly_progress_year_month ON monthly_progress(year, month);

-- Add comments
COMMENT ON TABLE monthly_progress IS 'Historical monthly progress tracking for all guild members';
COMMENT ON COLUMN monthly_progress.relics IS 'JSON object with agility, intelligence, strength arrays (4 values each)';
