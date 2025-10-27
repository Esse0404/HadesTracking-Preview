-- Add stats columns to progress table
-- Strength stats
ALTER TABLE progress ADD COLUMN IF NOT EXISTS strength_1 INTEGER DEFAULT 0 CHECK (strength_1 >= 0 AND strength_1 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS strength_2 INTEGER DEFAULT 0 CHECK (strength_2 >= 0 AND strength_2 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS strength_3 INTEGER DEFAULT 0 CHECK (strength_3 >= 0 AND strength_3 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS strength_4 INTEGER DEFAULT 0 CHECK (strength_4 >= 0 AND strength_4 <= 60);

-- Agility stats
ALTER TABLE progress ADD COLUMN IF NOT EXISTS agility_1 INTEGER DEFAULT 0 CHECK (agility_1 >= 0 AND agility_1 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS agility_2 INTEGER DEFAULT 0 CHECK (agility_2 >= 0 AND agility_2 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS agility_3 INTEGER DEFAULT 0 CHECK (agility_3 >= 0 AND agility_3 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS agility_4 INTEGER DEFAULT 0 CHECK (agility_4 >= 0 AND agility_4 <= 60);

-- Intelligence stats
ALTER TABLE progress ADD COLUMN IF NOT EXISTS intelligence_1 INTEGER DEFAULT 0 CHECK (intelligence_1 >= 0 AND intelligence_1 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS intelligence_2 INTEGER DEFAULT 0 CHECK (intelligence_2 >= 0 AND intelligence_2 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS intelligence_3 INTEGER DEFAULT 0 CHECK (intelligence_3 >= 0 AND intelligence_3 <= 60);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS intelligence_4 INTEGER DEFAULT 0 CHECK (intelligence_4 >= 0 AND intelligence_4 <= 60);

-- Add comments for clarity
COMMENT ON COLUMN progress.strength_1 IS 'Strength level 1 (0-60)';
COMMENT ON COLUMN progress.strength_2 IS 'Strength level 2 (0-60)';
COMMENT ON COLUMN progress.strength_3 IS 'Strength level 3 (0-60)';
COMMENT ON COLUMN progress.strength_4 IS 'Strength level 4 (0-60)';

COMMENT ON COLUMN progress.agility_1 IS 'Agility level 1 (0-60)';
COMMENT ON COLUMN progress.agility_2 IS 'Agility level 2 (0-60)';
COMMENT ON COLUMN progress.agility_3 IS 'Agility level 3 (0-60)';
COMMENT ON COLUMN progress.agility_4 IS 'Agility level 4 (0-60)';

COMMENT ON COLUMN progress.intelligence_1 IS 'Intelligence level 1 (0-60)';
COMMENT ON COLUMN progress.intelligence_2 IS 'Intelligence level 2 (0-60)';
COMMENT ON COLUMN progress.intelligence_3 IS 'Intelligence level 3 (0-60)';
COMMENT ON COLUMN progress.intelligence_4 IS 'Intelligence level 4 (0-60)';

