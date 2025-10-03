
-- Migration script to fix schema issues
-- Run this in Supabase SQL Editor

-- Add missing student_name column to votes table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'votes' AND column_name = 'student_name'
    ) THEN
        ALTER TABLE votes ADD COLUMN student_name VARCHAR(255);
        RAISE NOTICE 'Added student_name column to votes table';
    ELSE
        RAISE NOTICE 'student_name column already exists';
    END IF;
END $$;

-- ✅ TASK 1: Add voter_ip column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'votes' AND column_name = 'voter_ip'
    ) THEN
        ALTER TABLE votes ADD COLUMN voter_ip VARCHAR(45);
        RAISE NOTICE '✅ Added voter_ip column to votes table';
    ELSE
        RAISE NOTICE 'voter_ip column already exists';
    END IF;
END $$;

-- ✅ TASK 2: Add timezone column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'votes' AND column_name = 'timezone'
    ) THEN
        ALTER TABLE votes ADD COLUMN timezone VARCHAR(50);
        RAISE NOTICE '✅ Added timezone column to votes table';
    ELSE
        RAISE NOTICE 'timezone column already exists';
    END IF;
END $$;

-- ✅ TASK 3: Make student_name nullable (remove NOT NULL constraint)
ALTER TABLE votes ALTER COLUMN student_name DROP NOT NULL;

-- Update existing votes to have student names from students table
UPDATE votes 
SET student_name = s.name 
FROM students s 
WHERE votes.matric_no = s.matric_no 
AND votes.student_name IS NULL;

-- Create heartbeat table if it doesn't exist
CREATE TABLE IF NOT EXISTS heartbeat (
    id BIGSERIAL PRIMARY KEY,
    pinged_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for heartbeat table
ALTER TABLE heartbeat ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Allow public insert on heartbeat" ON heartbeat;

-- Create policy to allow public inserts
CREATE POLICY "Allow public insert on heartbeat" ON heartbeat
    FOR INSERT WITH CHECK (true);

-- Grant insert permission to anon users
GRANT INSERT ON heartbeat TO anon;

-- Grant select permission for checking table existence
GRANT SELECT ON heartbeat TO anon;

-- ✅ TASK 4: Refresh schema cache by updating table comment
COMMENT ON TABLE votes IS 'Stores voter submissions - Schema updated: ' || NOW()::TEXT;

-- ✅ Display completion summary
DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ SCHEMA FIX COMPLETED SUCCESSFULLY';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    RAISE NOTICE '✅ TASK 1: voter_ip column added';
    RAISE NOTICE '✅ TASK 2: timezone column added';
    RAISE NOTICE '✅ TASK 3: student_name constraint removed';
    RAISE NOTICE '✅ TASK 4: Schema cache refreshed';
    RAISE NOTICE '';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Refresh your application';
    RAISE NOTICE '2. Test voting functionality';
    RAISE NOTICE '3. Check error handling';
    RAISE NOTICE '';
END $$;
