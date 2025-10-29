-- Migration script: Update gvg_battles table structure
-- From: our_stars + opponent_stars (old structure)
-- To: stars (new structure)

-- Step 0: Drop existing constraint if it exists (might have been partially created)
ALTER TABLE gvg_battles
  DROP CONSTRAINT IF EXISTS gvg_battles_player_or_opponent_check;

-- Step 1: Add new stars column (nullable for now)
-- Safe to run even if column already exists
ALTER TABLE gvg_battles
  ADD COLUMN IF NOT EXISTS stars INT;

-- If stars column already exists but has NULLs, set to 0 for records without stars
UPDATE gvg_battles
SET stars = COALESCE(stars, 0)
WHERE stars IS NULL;

-- Step 2: Make our_player_id and opponent_index nullable FIRST
-- (This must be done before we can update them)
ALTER TABLE gvg_battles
  ALTER COLUMN our_player_id DROP NOT NULL,
  ALTER COLUMN opponent_index DROP NOT NULL;

-- Step 3: Migrate data
-- IMPORTANT: The old structure had both our_player_id AND opponent_index set in each record
-- The new structure requires separate records for our players and opponents
-- So we need to:
-- 1. First, create separate records for opponents (using opponent_stars) BEFORE we null opponent_index
-- 2. Then, update existing records to be for our players (set opponent_index to NULL)

-- First, create new records for opponents (with opponent_index, our_player_id = NULL)
-- Only for records that have both fields set (original structure)
-- Safe: Uses ON CONFLICT DO NOTHING, won't duplicate existing records
INSERT INTO gvg_battles (field_id, our_player_id, opponent_index, stars, created_at, updated_at)
SELECT DISTINCT
  field_id,
  NULL::uuid as our_player_id,
  opponent_index,
  COALESCE(opponent_stars, 0) as stars,
  created_at,
  updated_at
FROM gvg_battles
WHERE our_player_id IS NOT NULL 
  AND opponent_index IS NOT NULL
  AND (opponent_stars IS NOT NULL AND opponent_stars > 0)
  -- Only create if opponent record doesn't already exist
  AND NOT EXISTS (
    SELECT 1 FROM gvg_battles b2
    WHERE b2.field_id = gvg_battles.field_id
      AND b2.opponent_index = gvg_battles.opponent_index
      AND b2.our_player_id IS NULL
  )
ON CONFLICT (field_id, our_player_id, opponent_index) DO NOTHING;

-- Now update existing records to be for our players (set opponent_index to NULL)
-- These will keep our_player_id and use our_stars
-- Safe: Only updates records that still have both fields set
UPDATE gvg_battles
SET 
  stars = COALESCE(stars, our_stars, 0),  -- Preserve existing stars if already set
  opponent_index = NULL
WHERE our_player_id IS NOT NULL 
  AND opponent_index IS NOT NULL
  AND (stars IS NULL OR stars = 0);  -- Only update if stars not already set or is 0

-- Step 4: Set default and make NOT NULL for stars
ALTER TABLE gvg_battles
  ALTER COLUMN stars SET DEFAULT 0,
  ALTER COLUMN stars SET NOT NULL;

-- Step 5: Add check constraint for stars range
ALTER TABLE gvg_battles
  DROP CONSTRAINT IF EXISTS gvg_battles_stars_check,
  ADD CONSTRAINT gvg_battles_stars_check CHECK (stars >= 0 AND stars <= 4);

-- Step 6: Verify no records have both fields set before adding constraint
-- If there are still records with both, fix them first
DO $$
BEGIN
  -- Fix any remaining records with both fields set
  WHILE EXISTS (
    SELECT 1 FROM gvg_battles 
    WHERE our_player_id IS NOT NULL AND opponent_index IS NOT NULL
  ) LOOP
    -- Create opponent records for remaining dual-field records
    INSERT INTO gvg_battles (field_id, our_player_id, opponent_index, stars, created_at, updated_at)
    SELECT DISTINCT
      field_id,
      NULL::uuid as our_player_id,
      opponent_index,
      COALESCE(opponent_stars, 0) as stars,
      created_at,
      updated_at
    FROM gvg_battles
    WHERE our_player_id IS NOT NULL 
      AND opponent_index IS NOT NULL
      AND (opponent_stars IS NOT NULL AND opponent_stars > 0)
      AND NOT EXISTS (
        SELECT 1 FROM gvg_battles b2
        WHERE b2.field_id = gvg_battles.field_id
          AND b2.opponent_index = gvg_battles.opponent_index
          AND b2.our_player_id IS NULL
      )
    ON CONFLICT (field_id, our_player_id, opponent_index) DO NOTHING;
    
    -- Now null opponent_index in remaining records
    UPDATE gvg_battles
    SET 
      stars = COALESCE(stars, our_stars, 0),
      opponent_index = NULL
    WHERE our_player_id IS NOT NULL 
      AND opponent_index IS NOT NULL;
  END LOOP;
END $$;

-- Step 7: Add constraint that either our_player_id OR opponent_index must be set
-- Only add if no records violate the constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM gvg_battles 
    WHERE (our_player_id IS NOT NULL AND opponent_index IS NOT NULL) OR
          (our_player_id IS NULL AND opponent_index IS NULL)
  ) THEN
    ALTER TABLE gvg_battles
      DROP CONSTRAINT IF EXISTS gvg_battles_player_or_opponent_check;
    
    ALTER TABLE gvg_battles
      ADD CONSTRAINT gvg_battles_player_or_opponent_check CHECK (
        (our_player_id IS NOT NULL AND opponent_index IS NULL) OR
        (our_player_id IS NULL AND opponent_index IS NOT NULL)
      );
  ELSE
    RAISE NOTICE 'Warning: Cannot add constraint - some records still violate the rule';
  END IF;
END $$;

-- Step 8: Remove old columns (if they exist)
-- IMPORTANT: Only run this after verifying that the migration worked correctly!
-- First, verify that all stars values are set correctly:
-- SELECT COUNT(*) FROM gvg_battles WHERE stars IS NULL;
-- If the count is 0, then it's safe to remove the old columns.

-- Uncomment the lines below only after verifying the migration:
-- ALTER TABLE gvg_battles
--   DROP COLUMN IF EXISTS our_stars,
--   DROP COLUMN IF EXISTS opponent_stars;

-- Update comments
COMMENT ON COLUMN gvg_battles.opponent_index IS 'Index (0-3) indicating which opponent this score belongs to (NULL if our_player_id is set)';
COMMENT ON COLUMN gvg_battles.stars IS 'Stars earned by this player/opponent (0-4)';

