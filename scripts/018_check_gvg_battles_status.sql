-- Quick check script: See current state of gvg_battles table
-- Run this FIRST to see what needs to be migrated

-- Check if stars column exists
SELECT 
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'gvg_battles' AND column_name = 'stars'
    ) THEN '✅ stars column exists'
    ELSE '❌ stars column does NOT exist'
  END AS stars_column_status;

-- Check column nullability
SELECT 
  column_name,
  is_nullable
FROM information_schema.columns
WHERE table_name = 'gvg_battles' 
  AND column_name IN ('our_player_id', 'opponent_index', 'stars', 'our_stars', 'opponent_stars')
ORDER BY column_name;

-- Check for records with both fields set (problematic)
SELECT 
  COUNT(*) as records_with_both_fields_set
FROM gvg_battles
WHERE our_player_id IS NOT NULL 
  AND opponent_index IS NOT NULL;

-- Check for records with stars already set
SELECT 
  COUNT(*) as total_records,
  COUNT(stars) as records_with_stars,
  COUNT(CASE WHEN stars IS NULL THEN 1 END) as records_without_stars
FROM gvg_battles;

-- Sample of current data structure
SELECT 
  id,
  field_id,
  our_player_id,
  opponent_index,
  stars,
  our_stars,
  opponent_stars
FROM gvg_battles
LIMIT 10;

