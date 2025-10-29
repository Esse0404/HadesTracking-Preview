-- Drop all GVG tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS gvg_battles CASCADE;
DROP TABLE IF EXISTS gvg_fields CASCADE;
DROP TABLE IF EXISTS gvg_events CASCADE;

