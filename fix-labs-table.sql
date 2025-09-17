-- Fix labs table by adding missing columns
-- This script should be run in Supabase SQL Editor

-- Check if columns exist and add them if they don't
DO $$ 
BEGIN
    -- Add theory column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'labs' AND column_name = 'theory') THEN
        ALTER TABLE labs ADD COLUMN theory TEXT;
    END IF;
    
    -- Add process column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'labs' AND column_name = 'process') THEN
        ALTER TABLE labs ADD COLUMN process TEXT;
    END IF;
    
    -- Add video_file column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'labs' AND column_name = 'video_file') THEN
        ALTER TABLE labs ADD COLUMN video_file JSONB;
    END IF;
END $$;

-- Verify the table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'labs' 
ORDER BY ordinal_position;

