-- Add artifacts column to progress table
-- This will store JSON data with artifact counts
-- Example: {"ancient_inscription_tablet": 1, "crown_of_fire": 2}

ALTER TABLE progress
ADD COLUMN IF NOT EXISTS artifacts JSONB DEFAULT '{}'::jsonb;

COMMENT ON COLUMN progress.artifacts IS 'JSON object storing artifact counts. Key is artifact name, value is count (0-99).';

