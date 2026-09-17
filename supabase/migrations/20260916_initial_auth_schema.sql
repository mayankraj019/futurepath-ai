-- =============================================================================
-- FuturePath AI — Supabase Database Migration & Row Level Security
-- Migration: 20260916_initial_auth_schema.sql
-- Description: Sets up user profiles, career assessment persistence,
--              recommendation snapshots, automatic user trigger, and strict RLS.
-- =============================================================================

-- 1. PROFILES TABLE
-- Directly linked to Supabase auth.users via UUID primary key.
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. CAREER PROFILES TABLE
-- Stores assessment inputs, roadmap progress, and completion status.
CREATE TABLE IF NOT EXISTS public.career_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  age_range TEXT NOT NULL DEFAULT '',
  education TEXT NOT NULL DEFAULT '',
  stream TEXT NOT NULL DEFAULT '',
  interests JSONB NOT NULL DEFAULT '[]'::jsonb,
  traits JSONB NOT NULL DEFAULT '[]'::jsonb,
  work_preferences TEXT NOT NULL DEFAULT '',
  goals JSONB NOT NULL DEFAULT '[]'::jsonb,
  milestones JSONB NOT NULL DEFAULT '[false,false,false,false,false,false]'::jsonb,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT career_profiles_user_id_unique UNIQUE (user_id)
);

-- 3. RECOMMENDATION SNAPSHOTS TABLE
-- Immutable log of career evaluation outcomes and roadmap models for the user.
CREATE TABLE IF NOT EXISTS public.recommendation_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  career_id TEXT NOT NULL,
  career_name TEXT NOT NULL,
  fit_score NUMERIC NOT NULL,
  readiness_score NUMERIC NOT NULL,
  engine_version TEXT NOT NULL DEFAULT 'v2.4',
  snapshot_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Create indexes for performant lookups
CREATE INDEX IF NOT EXISTS idx_career_profiles_user_id ON public.career_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_rec_snapshots_user_id ON public.recommendation_snapshots(user_id);
CREATE INDEX IF NOT EXISTS idx_rec_snapshots_created ON public.recommendation_snapshots(created_at DESC);

-- =============================================================================
-- AUTOMATIC PROFILE CREATION TRIGGER
-- Whenever a user signs up through Supabase Auth, a profile row is created.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, avatar_url, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    timezone('utc'::text, now()),
    timezone('utc'::text, now())
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    display_name = COALESCE(EXCLUDED.display_name, public.profiles.display_name),
    updated_at = timezone('utc'::text, now());

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Helper function to automatically update `updated_at` column
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_profiles_updated_at ON public.profiles;
CREATE TRIGGER trigger_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trigger_career_profiles_updated_at ON public.career_profiles;
CREATE TRIGGER trigger_career_profiles_updated_at
  BEFORE UPDATE ON public.career_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Strict user isolation: users can ONLY access and modify their own records.
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendation_snapshots ENABLE ROW LEVEL SECURITY;

-- 1. profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- 2. career_profiles policies
CREATE POLICY "Users can view own career profile"
  ON public.career_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own career profile"
  ON public.career_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own career profile"
  ON public.career_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own career profile"
  ON public.career_profiles
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 3. recommendation_snapshots policies (immutable history)
CREATE POLICY "Users can view own recommendation snapshots"
  ON public.recommendation_snapshots
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own recommendation snapshots"
  ON public.recommendation_snapshots
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own recommendation snapshots"
  ON public.recommendation_snapshots
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
