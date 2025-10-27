-- Add book progress columns to progress table (DECIMAL to support decimals like 90.98)
ALTER TABLE progress ADD COLUMN IF NOT EXISTS book_progress DECIMAL(5,2) DEFAULT 0 CHECK (book_progress >= 0 AND book_progress <= 100);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS book2_progress DECIMAL(5,2) DEFAULT 0 CHECK (book2_progress >= 0 AND book2_progress <= 100);
ALTER TABLE progress ADD COLUMN IF NOT EXISTS book3_progress DECIMAL(5,2) DEFAULT 0 CHECK (book3_progress >= 0 AND book3_progress <= 100);

-- Add comments for clarity
COMMENT ON COLUMN progress.book_progress IS 'Progress 0-100% for Book of Heroes';
COMMENT ON COLUMN progress.book2_progress IS 'Progress 0-100% for Book of Light';
COMMENT ON COLUMN progress.book3_progress IS 'Progress 0-100% for Book of Darkness';
