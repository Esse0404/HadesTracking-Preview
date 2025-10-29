-- Clear all data from GVG tables (but keep the tables structure)
-- Order matters due to foreign key constraints

-- Delete in reverse order of dependencies:
-- 1. Delete battles first (has foreign key to fields)
DELETE FROM gvg_battles;

-- 2. Delete fields (has foreign key to events)
DELETE FROM gvg_fields;

-- 3. Delete events (has no dependencies)
DELETE FROM gvg_events;

-- Verify deletion (should return 0 for all)
-- SELECT COUNT(*) FROM gvg_battles;
-- SELECT COUNT(*) FROM gvg_fields;
-- SELECT COUNT(*) FROM gvg_events;

