-- Database Setup for Voters Web App
-- Run these SQL commands in Supabase SQL Editor

-- =============================================
-- 1. Create Candidates Table
-- =============================================
CREATE TABLE IF NOT EXISTS candidates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    manifesto TEXT,
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- 2. Create Students Table
-- =============================================
CREATE TABLE IF NOT EXISTS students (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    matric_no CHAR(8) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    department VARCHAR(255) NOT NULL,
    sex VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT valid_matric_format CHECK (matric_no ~ '^24HAP(0[0-9]{2}|1[0-9]{2}|200)$'),
    CONSTRAINT valid_sex CHECK (sex IN ('Male', 'Female', 'Other'))
);

-- Create index for fast matric number lookups
CREATE INDEX IF NOT EXISTS idx_students_matric_no ON students(matric_no);

-- =============================================
-- 3. Create Votes Table
-- =============================================
CREATE TABLE IF NOT EXISTS votes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    matric_no CHAR(8) NOT NULL,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    voted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    position VARCHAR(255) NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    voter_ip VARCHAR(45),
    timezone VARCHAR(50),
    CONSTRAINT unique_vote_per_position UNIQUE (matric_no, position),
    CONSTRAINT fk_student_matric FOREIGN KEY (matric_no) REFERENCES students(matric_no) ON DELETE RESTRICT
);

-- =============================================
-- Create Heartbeat Table for Keep-Alive
-- =============================================
CREATE TABLE IF NOT EXISTS heartbeat (
    id BIGSERIAL PRIMARY KEY,
    pinged_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for heartbeat table
ALTER TABLE heartbeat ENABLE ROW LEVEL SECURITY;

-- Allow public insert on heartbeat table
CREATE POLICY "Allow public insert on heartbeat" ON heartbeat
    FOR INSERT WITH CHECK (true);

-- Grant insert permission to anon users
GRANT INSERT ON heartbeat TO anon;

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_votes_matric_no ON votes(matric_no);
CREATE INDEX IF NOT EXISTS idx_votes_candidate_id ON votes(candidate_id);
CREATE INDEX IF NOT EXISTS idx_votes_position ON votes(position);
CREATE INDEX IF NOT EXISTS idx_votes_matric_position ON votes(matric_no, position);

-- =============================================
-- 4. Create Election Settings Table
-- =============================================
CREATE TABLE IF NOT EXISTS election_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default election settings
INSERT INTO election_settings (setting_key, setting_value) VALUES
    ('voting_enabled', 'true'),
    ('results_visible', 'false'),
    ('winners_visible', 'false'),
    ('voting_start_time', NULL),
    ('voting_end_time', NULL),
    ('election_title', 'University Elections'),
    ('timezone', 'UTC'),
    ('site_title', 'University Elections - Voting System'),
    ('site_heading', 'University Elections'),
    ('footer_company', 'ZAO INC.'),
    ('footer_email', 'ayansipe@gmail.com'),
    ('footer_phone', '+234 (0) 9168167032')
ON CONFLICT (setting_key) DO NOTHING;

-- =============================================
-- 5. Create Admin Roles Table
-- =============================================
CREATE TABLE IF NOT EXISTS admin_roles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'sub_admin',
    created_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    CONSTRAINT valid_role CHECK (role IN ('super_admin', 'sub_admin'))
);

-- Insert default super admin
INSERT INTO admin_roles (email, role, created_by) VALUES
    ('admin@election.com', 'super_admin', 'system')
ON CONFLICT (email) DO NOTHING;

-- =============================================
-- 6. Create Position Schedules Table
-- =============================================
CREATE TABLE IF NOT EXISTS position_schedules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    position VARCHAR(255) UNIQUE NOT NULL,
    voting_start_time TIMESTAMP WITH TIME ZONE,
    voting_end_time TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- 7. Create Election Winners Table
-- =============================================
CREATE TABLE IF NOT EXISTS election_winners (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    position VARCHAR(255) NOT NULL,
    rank INTEGER NOT NULL DEFAULT 1,
    declared_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    declared_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_candidate_winner UNIQUE (candidate_id),
    CONSTRAINT unique_position_rank UNIQUE (position, rank),
    CONSTRAINT valid_rank CHECK (rank > 0)
);

-- Create indexes for election_winners
CREATE INDEX IF NOT EXISTS idx_election_winners_position ON election_winners(position);
CREATE INDEX IF NOT EXISTS idx_election_winners_candidate_id ON election_winners(candidate_id);
CREATE INDEX IF NOT EXISTS idx_election_winners_rank ON election_winners(rank);

-- =============================================
-- 8. Create Audit Logs Table
-- =============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    admin_email VARCHAR(255),
    action VARCHAR(255) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for audit logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_email ON audit_logs(admin_email);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- =============================================
-- 6. Create Storage Bucket for Candidate Photos
-- =============================================
-- Run this in SQL Editor:
INSERT INTO storage.buckets (id, name, public)
VALUES ('candidate-photos', 'candidate-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Set storage policy to allow public access for reading
CREATE POLICY "Public Access for candidate photos" ON storage.objects
FOR SELECT USING (bucket_id = 'candidate-photos');

-- Allow authenticated users (admins) to upload
CREATE POLICY "Authenticated users can upload candidate photos" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'candidate-photos' AND auth.role() = 'authenticated');

-- Allow authenticated users (admins) to delete
CREATE POLICY "Authenticated users can delete candidate photos" ON storage.objects
FOR DELETE USING (bucket_id = 'candidate-photos' AND auth.role() = 'authenticated');

-- =============================================
-- 7. Enable Row Level Security (RLS)
-- =============================================
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE election_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 8. Create RLS Policies for Candidates
-- =============================================
-- Everyone can read candidates
CREATE POLICY "Public can view candidates" ON candidates
FOR SELECT USING (true);

-- Only authenticated users (admins) can insert candidates
CREATE POLICY "Authenticated users can insert candidates" ON candidates
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Only authenticated users (admins) can update candidates
CREATE POLICY "Authenticated users can update candidates" ON candidates
FOR UPDATE USING (auth.role() = 'authenticated');

-- Only authenticated users (admins) can delete candidates
CREATE POLICY "Authenticated users can delete candidates" ON candidates
FOR DELETE USING (auth.role() = 'authenticated');

-- =============================================
-- 9. Create RLS Policies for Students
-- =============================================
-- Only authenticated users (admins) can view all students
CREATE POLICY "Authenticated users can view students" ON students
FOR SELECT USING (auth.role() = 'authenticated');

-- Only authenticated users (admins) can insert students
CREATE POLICY "Authenticated users can insert students" ON students
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Only authenticated users (admins) can update students
CREATE POLICY "Authenticated users can update students" ON students
FOR UPDATE USING (auth.role() = 'authenticated');

-- Only authenticated users (admins) can delete students
CREATE POLICY "Authenticated users can delete students" ON students
FOR DELETE USING (auth.role() = 'authenticated');

-- =============================================
-- 10. Create RLS Policies for Votes
-- =============================================
-- Drop existing policies first to avoid conflicts
DROP POLICY IF EXISTS "Anyone can vote" ON votes;
DROP POLICY IF EXISTS "Authenticated users can view votes" ON votes;
DROP POLICY IF EXISTS "Authenticated users can delete votes" ON votes;
DROP POLICY IF EXISTS "Public can insert votes" ON votes;

-- Everyone can insert votes (voting) - this allows public voting
CREATE POLICY "Public can insert votes" ON votes
FOR INSERT WITH CHECK (true);

-- Only authenticated users (admins) can view all votes
CREATE POLICY "Authenticated users can view votes" ON votes
FOR SELECT USING (auth.role() = 'authenticated');

-- Only authenticated users (admins) can delete votes
CREATE POLICY "Authenticated users can delete votes" ON votes
FOR DELETE USING (auth.role() = 'authenticated');

-- =============================================
-- 11. Create RLS Policies for Election Settings
-- =============================================
-- Everyone can read election settings
CREATE POLICY "Public can view election settings" ON election_settings
FOR SELECT USING (true);

-- Only authenticated users (admins) can update settings
CREATE POLICY "Authenticated users can update election settings" ON election_settings
FOR UPDATE USING (auth.role() = 'authenticated');

-- Only authenticated users (admins) can insert settings
CREATE POLICY "Authenticated users can insert election settings" ON election_settings
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- =============================================
-- 12. Create RLS Policies for Election Winners
-- =============================================
ALTER TABLE election_winners ENABLE ROW LEVEL SECURITY;

-- Everyone can read declared winners
CREATE POLICY "Public can view election winners" ON election_winners
FOR SELECT USING (true);

-- Only authenticated users (admins) can declare winners
CREATE POLICY "Authenticated users can declare winners" ON election_winners
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Only authenticated users (admins) can update winner declarations
CREATE POLICY "Authenticated users can update winners" ON election_winners
FOR UPDATE USING (auth.role() = 'authenticated');

-- Only authenticated users (admins) can remove winner declarations
CREATE POLICY "Authenticated users can delete winners" ON election_winners
FOR DELETE USING (auth.role() = 'authenticated');

-- =============================================
-- 13. Create RLS Policies for Audit Logs
-- =============================================
-- Only authenticated users (admins) can view audit logs
CREATE POLICY "Authenticated users can view audit logs" ON audit_logs
FOR SELECT USING (auth.role() = 'authenticated');

-- Only authenticated users (admins) can insert audit logs
CREATE POLICY "Authenticated users can insert audit logs" ON audit_logs
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- =============================================
-- 13. Create Function to Get Vote Counts by Candidate
-- =============================================
CREATE OR REPLACE FUNCTION get_vote_counts()
RETURNS TABLE (
    candidate_id UUID,
    candidate_name VARCHAR,
    position VARCHAR,
    vote_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.name,
        c.position,
        COUNT(v.id) as vote_count
    FROM candidates c
    LEFT JOIN votes v ON c.id = v.candidate_id
    GROUP BY c.id, c.name, c.position
    ORDER BY c.position, vote_count DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 14. Create Function to Get Vote Counts by Position
-- =============================================
CREATE OR REPLACE FUNCTION get_votes_by_position()
RETURNS TABLE (
    position VARCHAR,
    total_votes BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.position,
        COUNT(v.id) as total_votes
    FROM candidates c
    LEFT JOIN votes v ON c.id = v.candidate_id
    GROUP BY c.position
    ORDER BY total_votes DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 15. Validate Student Function (For Voting)
-- =============================================
-- This function validates a student's matric number and returns their information
-- Used by the public voting interface to verify students before allowing votes
CREATE OR REPLACE FUNCTION validate_student(p_matric_no TEXT)
RETURNS TABLE (
    matric_no CHAR(8),
    name VARCHAR(255),
    department VARCHAR(255)
) 
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT s.matric_no, s.name, s.department
    FROM students s
    WHERE s.matric_no = p_matric_no;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permission to anonymous users (for voting)
GRANT EXECUTE ON FUNCTION validate_student(TEXT) TO anon;
GRANT EXECUTE ON FUNCTION validate_student(TEXT) TO authenticated;

-- =============================================
-- 16. Insert Sample Students for Testing
-- =============================================
-- Insert some sample students for testing purposes
INSERT INTO students (matric_no, name, department, sex) VALUES
    ('24HAP001', 'John Doe', 'Computer Science', 'Male'),
    ('24HAP002', 'Jane Smith', 'Engineering', 'Female'),
    ('24HAP003', 'Mike Johnson', 'Business Administration', 'Male'),
    ('24HAP004', 'Sarah Wilson', 'Medicine', 'Female'),
    ('24HAP005', 'David Brown', 'Law', 'Male')
ON CONFLICT (matric_no) DO NOTHING;

-- =============================================
-- 16. Create Admin User
-- =============================================
-- NOTE: This application uses Supabase Auth for admin authentication.
-- There is NO separate 'admins' table - admin accounts are managed 
-- through Supabase's built-in Authentication system.

-- RECOMMENDED METHOD (Via Supabase Dashboard):
-- ┌─────────────────────────────────────────────────────────────┐
-- │  1. Go to Supabase Dashboard > Authentication > Users       │
-- │  2. Click "Add User" button                                 │
-- │  3. Enter email: admin@election.com                         │
-- │  4. Enter password: Admin@2024!                             │
-- │  5. Click "Create user"                                     │
-- │  6. Admin can now login to the application                  │
-- └─────────────────────────────────────────────────────────────┘
--
-- You can create multiple admin accounts by repeating these steps.
-- Each admin will be tracked in the audit_logs table by their email.

-- ALTERNATIVE METHOD (Via SQL - Advanced):
-- If you have access to the auth schema, you can create admin users via SQL.
-- This requires superuser privileges or service_role key:
--
-- Using Supabase SQL Editor with service_role access:
-- 
-- First, enable the pgcrypto extension if not already enabled:
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;
-- 
-- Then insert the admin user:
-- INSERT INTO auth.users (
--     instance_id,
--     id,
--     aud,
--     role,
--     email,
--     encrypted_password,
--     email_confirmed_at,
--     confirmation_sent_at,
--     recovery_sent_at,
--     email_change_sent_at,
--     created_at,
--     updated_at,
--     confirmation_token,
--     email_change,
--     email_change_confirm_status,
--     banned_until,
--     reauthentication_token,
--     reauthentication_sent_at,
--     is_sso_user,
--     deleted_at
-- ) VALUES (
--     '00000000-0000-0000-0000-000000000000',
--     gen_random_uuid(),
--     'authenticated',
--     'authenticated', 
--     'admin@election.com',
--     crypt('Admin@2024!', gen_salt('bf')),
--     NOW(),
--     NOW(),
--     NOW(),
--     NOW(),
--     NOW(),
--     NOW(),
--     '',
--     '',
--     0,
--     NULL,
--     '',
--     NOW(),
--     false,
--     NULL
-- );
--
-- IMPORTANT: The dashboard method is strongly recommended as it handles
-- all necessary fields and validations automatically.

-- =============================================
-- SQL COMMAND TO CREATE ADMIN ACCOUNT
-- (For copy-paste convenience)
-- =============================================
-- After running all the above setup commands, create your admin account
-- using ONE of these methods:
--
-- METHOD 1: Supabase Dashboard (RECOMMENDED)
--   → Go to: Dashboard > Authentication > Users > Add User
--   → Email: admin@election.com
--   → Password: Admin@2024!
--   → Auto Confirm User: YES
--
-- METHOD 2: Via API call (if you have service_role key)
--   You can use the Supabase management API or Auth Admin endpoints.
--
-- Once created, the admin can login at the application's admin panel.
-- The admin's actions will be logged in the audit_logs table.

-- =============================================
-- 17. Helper Functions
-- =============================================

-- Function to reset all votes
CREATE OR REPLACE FUNCTION reset_all_votes()
RETURNS VOID AS $$
BEGIN
    DELETE FROM votes;
    INSERT INTO audit_logs (action, details) 
    VALUES ('RESET_VOTES', 'All votes have been reset');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get election statistics
CREATE OR REPLACE FUNCTION get_election_stats()
RETURNS JSON AS $$
DECLARE
    stats JSON;
BEGIN
    SELECT json_build_object(
        'total_votes', (SELECT COUNT(*) FROM votes),
        'total_candidates', (SELECT COUNT(*) FROM candidates),
        'unique_voters', (SELECT COUNT(DISTINCT matric_no) FROM votes),
        'positions_count', (SELECT COUNT(DISTINCT position) FROM candidates)
    ) INTO stats;

    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 18. Create Trigger for Updated_at Timestamp
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_candidates_updated_at BEFORE UPDATE ON candidates
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_election_settings_updated_at BEFORE UPDATE ON election_settings
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- SETUP COMPLETE
-- =============================================

-- Next Steps:
-- 1. Run all the above SQL commands in Supabase SQL Editor
-- 2. Create admin user in Supabase Dashboard > Authentication > Users
--    Email: admin@election.com
--    Password: Admin@2024!
-- 3. Verify all tables are created
-- 4. Test the application
