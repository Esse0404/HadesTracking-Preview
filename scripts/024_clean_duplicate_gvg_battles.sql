-- Clean duplicate gvg_battles records
-- This script removes duplicate battles, keeping only the most recent one for each
-- field_id + our_player_id + opponent_index combination

-- Delete duplicates, keeping the one with the most recent updated_at
-- (or the one with the highest id if updated_at is the same)

WITH ranked_battles AS (
  SELECT 
    id,
    field_id,
    our_player_id,
    opponent_index,
    ROW_NUMBER() OVER (
      PARTITION BY field_id, our_player_id, opponent_index 
      ORDER BY 
        COALESCE(updated_at, created_at) DESC NULLS LAST,
        id DESC
    ) as rn
  FROM gvg_battles
)
DELETE FROM gvg_battles
WHERE id IN (
  SELECT id FROM ranked_battles WHERE rn > 1
);

-- Verify no duplicates remain
-- This should return only rows with rn = 1 (or empty if everything is unique)
SELECT 
  field_id,
  our_player_id,
  opponent_index,
  COUNT(*) as count
FROM gvg_battles
GROUP BY field_id, our_player_id, opponent_index
HAVING COUNT(*) > 1;

