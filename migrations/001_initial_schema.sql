-- Phase 1: Database Schema & Migrations
-- Pattern Wishlist MVP - PostgreSQL + Row Level Security
-- Run this in Supabase SQL Editor

-- ============================================================================
-- TABLE: pattern_requests
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.pattern_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Add constraints
ALTER TABLE public.pattern_requests
ADD CONSTRAINT title_max_length CHECK (LENGTH(title) > 0 AND LENGTH(title) <= 255),
ADD CONSTRAINT description_not_empty CHECK (LENGTH(description) > 0);

-- Create indexes for common queries
CREATE INDEX idx_pattern_requests_user_id ON public.pattern_requests(user_id);
CREATE INDEX idx_pattern_requests_created_at ON public.pattern_requests(created_at DESC);

-- Enable RLS
ALTER TABLE public.pattern_requests ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- TABLE: votes
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pattern_request_id UUID NOT NULL REFERENCES public.pattern_requests(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, pattern_request_id)
);

-- Create indexes for common queries
CREATE INDEX idx_votes_user_id ON public.votes(user_id);
CREATE INDEX idx_votes_pattern_request_id ON public.votes(pattern_request_id);

-- Enable RLS
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES: pattern_requests
-- ============================================================================

-- Policy 1: Everyone can view pattern_requests (public read)
DROP POLICY IF EXISTS "anyone_can_view_pattern_requests" ON public.pattern_requests;
CREATE POLICY "anyone_can_view_pattern_requests"
  ON public.pattern_requests
  FOR SELECT
  USING (true);

-- Policy 2: Authenticated users can create pattern_requests
DROP POLICY IF EXISTS "authenticated_can_create_pattern_requests" ON public.pattern_requests;
CREATE POLICY "authenticated_can_create_pattern_requests"
  ON public.pattern_requests
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy 3: Users can only update their own pattern_requests
DROP POLICY IF EXISTS "users_can_update_own_pattern_requests" ON public.pattern_requests;
CREATE POLICY "users_can_update_own_pattern_requests"
  ON public.pattern_requests
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 4: Users can only delete their own pattern_requests
DROP POLICY IF EXISTS "users_can_delete_own_pattern_requests" ON public.pattern_requests;
CREATE POLICY "users_can_delete_own_pattern_requests"
  ON public.pattern_requests
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES: votes
-- ============================================================================

-- Policy 1: Everyone can view vote counts (SELECT on votes)
DROP POLICY IF EXISTS "anyone_can_view_votes" ON public.votes;
CREATE POLICY "anyone_can_view_votes"
  ON public.votes
  FOR SELECT
  USING (true);

-- Policy 2: Authenticated users can create votes
-- BUT they cannot vote for their own requests (enforced by trigger + constraint)
DROP POLICY IF EXISTS "authenticated_can_create_votes" ON public.votes;
CREATE POLICY "authenticated_can_create_votes"
  ON public.votes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy 3: Users can only delete their own votes
DROP POLICY IF EXISTS "users_can_delete_own_votes" ON public.votes;
CREATE POLICY "users_can_delete_own_votes"
  ON public.votes
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- TRIGGER: Prevent users from voting on their own requests
-- ============================================================================

-- Create function to prevent self-voting
DROP FUNCTION IF EXISTS public.prevent_self_voting() CASCADE;
CREATE FUNCTION public.prevent_self_voting()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.pattern_requests
    WHERE id = NEW.pattern_request_id AND user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'Users cannot vote for their own requests';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach trigger to votes table
DROP TRIGGER IF EXISTS trigger_prevent_self_voting ON public.votes;
CREATE TRIGGER trigger_prevent_self_voting
  BEFORE INSERT ON public.votes
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_self_voting();

-- ============================================================================
-- HELPER VIEW: Request vote counts
-- ============================================================================
-- This view makes it easier to query requests with their vote counts

DROP VIEW IF EXISTS public.requests_with_vote_counts;
CREATE VIEW public.requests_with_vote_counts AS
SELECT
  pr.id,
  pr.user_id,
  pr.title,
  pr.description,
  pr.created_at,
  pr.updated_at,
  COUNT(v.id) as vote_count
FROM public.pattern_requests pr
LEFT JOIN public.votes v ON pr.id = v.pattern_request_id
GROUP BY pr.id, pr.user_id, pr.title, pr.description, pr.created_at, pr.updated_at;

-- ============================================================================
-- SUMMARY
-- ============================================================================
-- Tables created:
--   ✓ pattern_requests (with RLS)
--   ✓ votes (with RLS and self-voting prevention)
--
-- RLS Policies:
--   ✓ Public read access to requests and votes
--   ✓ Authenticated create for requests and votes
--   ✓ Ownership-based update/delete for requests
--   ✓ Ownership-based delete for votes
--   ✓ Self-voting prevention via trigger
--
-- Constraints:
--   ✓ Title length (1-255 chars)
--   ✓ Description not empty
--   ✓ Unique vote per user per request
--   ✓ Cascade delete: request → votes
--
-- Indexes:
--   ✓ user_id on pattern_requests
--   ✓ created_at on pattern_requests (DESC)
--   ✓ user_id on votes
--   ✓ pattern_request_id on votes
-- ============================================================================
