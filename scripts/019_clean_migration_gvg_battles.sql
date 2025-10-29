-- Clean migration script: Safely migrate gvg_battles structure
-- Run this INSTEAD of 017 if you're getting constraint errors

-- Step 1: Remove ALL problematic constraints first
ALTER TABLE gvg_battles
  DROP CONSTRAINT IF EXISTS gvg_battles_player_or_opponent_check;

-- Step 2: Add stars column if it doesn't exist
ALTER TABLE gvg_battles
  ADD COLUMN IF NOT EXISTS stars INT;

-- Step 3: Make columns nullable (safe even if already nullable)
ALTER TABLE gvg_battles
  ALTER COLUMN our_player_id DROP NOT NULL,
  ALTER COLUMN opponent_index DROP NOT NULL;

-- Step 4: Initialize stars for existing records
UPDATE gvg_battles
SET stars = COALESCE(stars, our_stars, opponent_stars, 0)
WHERE stars IS NULL;

-- Step 5: Create opponent records ONLY if they don't exist and we have data to migrate
-- This only runs if we have records with both fields and opponent_stars > 0
DO $$
DECLARE
  rec_count INTEGER;
BEGIN
  -- Count records that need opponent records created
  SELECT COUNT(*) INTO rec_count
  FROM gvg_battles
  WHERE our_player_id IS NOT NULL 
    AND opponent_index IS NOT NULL
    AND opponent_stars IS NOT NULL
    AND opponent_stars > 0;
  
  IF rec_count > 0 THEN
    -- Create opponent records
    INSERT INTO gvg_battles (field_id, our_player_id, opponent_index, stars, created_at, updated_at)
    SELECT DISTINCT
      b1.field_id,
      NULL::uuid as our_player_id,
      b1.opponent_index,
      b1.opponent_stars as stars,
      b1.created_at,
      b1.updated_at
    FROM gvg_battles b1
    WHERE b1.our_player_id IS NOT NULL 
      AND b1.opponent_index IS NOT NULL
      AND b1.opponent_stars IS NOT NULL
      AND b1.opponent_stars > 0
      AND NOT EXISTS (
        SELECT 1 FROM gvg_battles b2
        WHERE b2.field_id = b1.field_id
          AND b2.opponent_index = b1.opponent_index
          AND b2.our_player_id IS NULL
      );
  END IF;
END $$;

-- Step 6: Update all records with both fields to remove opponent_index
-- Do this in batches to avoid issues
DO $$
DECLARE
  updated_count INTEGER;
BEGIN
  LOOP
    UPDATE gvg_battles
    SET 
      stars = COALESCE(stars, our_stars, 0),
      opponent_index = NULL
    WHERE our_player_id IS NOT NULL 
      AND opponent_index IS NOT NULL
    LIMIT 100;  -- Process in batches
    
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    EXIT WHEN updated_count = 0;
  END LOOP;
END $$;

-- Step 7: Set stars to NOT NULL and add default
ALTER TABLE gvg_battles
  ALTER COLUMN stars SET DEFAULT 0;

-- Update any remaining NULLs to 0
UPDATE gvg_battles
SET stars = 0
WHERE stars IS NULL;

-- Now make it NOT NULL
ALTER TABLE gvg_battles
  ALTER COLUMN stars SET NOT NULL;

-- Step 8: Add check constraint for stars range
ALTER TABLE gvg_battles
  DROP CONSTRAINT IF EXISTS gvg_battles_stars_check,
  ADD CONSTRAINT gvg_battles_stars_check CHECK (stars >= 0 AND stars <= 4);

-- Step 9: Verify there are NO records with both fields before adding final constraint
DO $$
DECLARE
  violating_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO violating_count
  FROM gvg_battles
  WHERE (our_player_id IS NOT NULL AND opponent_index IS NOT NULL) OR
        (our_player_id IS NULL AND opponent_index IS NULL);
  
  IF violating_count > 0 THEN
    RAISE EXCEPTION 'Cannot add constraint: % records still violate the rule. Please fix them first.', violating_count;
  ELSE
    -- Safe to add constraint
    ALTER TABLE gvg_battles
      ADD CONSTRAINT gvg_battles_player_or_opponent_check CHECK (
        (our_player_id IS NOT NULL AND opponent_index IS NULL) OR
        (our_player_id IS NULL AND opponent_index IS NOT NULL)
      );
    
    RAISE NOTICE 'Migration completed successfully!';
  END IF;
END $$;

-- Update comments
COMMENT ON COLUMN gvg_battles.opponent_index IS 'Index (0-3) indicating which opponent this score belongs to (NULL if our_player_id is set)';
COMMENT ON COLUMN gvg_battles.stars IS 'Stars earned by this player/opponent (0-4)';

-- Final verification query (optional - run manually to check)
-- SELECT 
--   COUNT(*) as total,
--   COUNT(CASE WHEN our_player_id IS NOT NULL AND opponent_index IS NULL THEN 1 END) as our_players,
--   COUNT(CASE WHEN our_player_id IS NULL AND opponent_index IS NOT NULL THEN 1 END) as opponents,
--   COUNT(CASE WHEN our_player_id IS NOT NULL AND opponent_index IS NOT NULL THEN 1 END) as invalid_both,
--   COUNT(CASE WHEN our_player_id IS NULL AND opponent_index IS NULL THEN 1 END) as invalid_none
-- FROM gvg_battles;

