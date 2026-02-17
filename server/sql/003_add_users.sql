-- SQL Script to Integrate with Supabase Authentication
-- This migration adds user_id foreign keys that reference Supabase's auth.users table
-- Supabase auth.users uses UUID for primary keys

-- Add user_id to meal_entry table (if column doesn't exist)
-- References Supabase's auth.users(id) which is a UUID
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'meal_entry' AND column_name = 'user_id'
    ) THEN
        ALTER TABLE "meal_entry" 
        ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add user_id to dine_entry table (if column doesn't exist)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'dine_entry' AND column_name = 'user_id'
    ) THEN
        ALTER TABLE "dine_entry" 
        ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Create index on user_id columns for better query performance
CREATE INDEX IF NOT EXISTS idx_meal_entry_user_id ON "meal_entry"(user_id);
CREATE INDEX IF NOT EXISTS idx_dine_entry_user_id ON "dine_entry"(user_id);

-- Optional: Create a public profiles table for additional user data
-- This is separate from Supabase's auth.users which is private
CREATE TABLE IF NOT EXISTS "profiles" (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name VARCHAR(255),
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security (RLS) on user tables
ALTER TABLE "meal_entry" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "dine_entry" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;

-- Create policies so users can only access their own data
CREATE POLICY "Users can view their own meal entries"
    ON "meal_entry" FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own meal entries"
    ON "meal_entry" FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own meal entries"
    ON "meal_entry" FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own meal entries"
    ON "meal_entry" FOR DELETE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own dine entries"
    ON "dine_entry" FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own dine entries"
    ON "dine_entry" FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own dine entries"
    ON "dine_entry" FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own dine entries"
    ON "dine_entry" FOR DELETE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own profile"
    ON "profiles" FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON "profiles" FOR UPDATE
    USING (auth.uid() = id);

-- Dining locations are public (no RLS needed)
