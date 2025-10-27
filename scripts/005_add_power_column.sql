-- Add power column to guild_members table
ALTER TABLE guild_members ADD COLUMN IF NOT EXISTS power BIGINT DEFAULT 0 CHECK (power >= 0);

-- Add comment for clarity
COMMENT ON COLUMN guild_members.power IS 'GVG Power score for the member';

-- Update existing members to have power = 0 if NULL
UPDATE guild_members SET power = 0 WHERE power IS NULL;

-- Make sure power cannot be NULL
ALTER TABLE guild_members ALTER COLUMN power SET NOT NULL;

