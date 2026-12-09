# Pattern Wishlist - Implementation Plan

## Overview
5 implementation phases to build a complete, secure, production-ready MVP in 2 hours.

---

## Phase 1: Database Schema & Migrations ⚙️
**Goal**: Set up PostgreSQL schema, migrations, and Row Level Security policies in Supabase

**Tasks**:
- [ ] Create `pattern_requests` table with schema
  - id (UUID, primary key)
  - user_id (UUID, foreign key to auth.users)
  - title (text, required, max 255 chars)
  - description (text, required)
  - created_at (timestamp)
  - updated_at (timestamp)
- [ ] Create `votes` table with schema
  - id (UUID, primary key)
  - user_id (UUID, foreign key to auth.users)
  - pattern_request_id (UUID, foreign key to pattern_requests)
  - created_at (timestamp)
  - Unique constraint: (user_id, pattern_request_id)
- [ ] Create RLS policy: Anyone can view pattern_requests
- [ ] Create RLS policy: Authenticated users can create pattern_requests
- [ ] Create RLS policy: Users can only edit/delete their own pattern_requests
- [ ] Create RLS policy: Authenticated users can create votes
- [ ] Create RLS policy: Users cannot vote for their own requests
- [ ] Create RLS policy: Users can only delete their own votes
- [ ] Enable CASCADE delete: pattern_requests → votes
- [ ] Write SQL migration file with all changes
- [ ] Test all RLS policies

**Verification**:
- [ ] Run migrations successfully in Supabase
- [ ] Verify tables and columns exist
- [ ] Verify unique constraints are in place
- [ ] Verify RLS policies are enabled

---

## Phase 2: Authentication (Supabase Auth) 🔐 ✅ COMPLETE
**Goal**: Implement user sign up, login, and logout with Supabase Auth

**Tasks**:
- [x] Install Supabase client library (`@supabase/supabase-js`)
- [x] Create auth context/provider for client-side state
- [x] Create sign-up page (`/auth/signup`)
  - [x] Email input field
  - [x] Password input field
  - [x] Sign up button
  - [x] Link to login page
  - [x] Display error messages
- [x] Create login page (`/auth/login`)
  - [x] Email input field
  - [x] Password input field
  - [x] Sign in button
  - [x] Link to sign up page
  - [x] Display error messages
- [x] Create logout button (place in layout/nav)
- [x] Protect routes: Redirect unauthenticated users from create/edit pages
- [x] Store user session in React context
- [x] Display user email in UI when authenticated

**Verification**:
- [x] Sign up with email and password
- [x] Confirm user is created in Supabase auth.users
- [x] Log in with same credentials
- [x] Log out and verify session is cleared
- [x] Unauthenticated users cannot access create/edit pages
- [x] Protected routes show login prompt

---

## Phase 3: Pattern Requests (CRUD) 📝 ✅ COMPLETE
**Goal**: Implement viewing, creating, editing, and deleting pattern requests

**Tasks**:
- [x] Create requests list page (`/`) showing all pattern_requests
  - [x] Fetch from Supabase
  - [x] Display: title, description, author, vote count
  - [x] Disable vote buttons if not authenticated
- [x] Create request detail view (optional, or inline)
- [x] Create new request page (`/requests/new`)
  - [x] Title input (max 255 chars, required)
  - [x] Description input (required)
  - [x] Submit button
  - [x] Redirect to home after success
- [x] Create edit request page (`/requests/[id]/edit`)
  - [x] Load existing request data
  - [x] Pre-fill form
  - [x] Update button
  - [x] Delete button
  - [x] Redirect to home after success
  - [x] Only show for authenticated user who owns the request
- [x] Fetch requests from Supabase with error handling
- [x] Implement form validation

**Verification**:
- [x] View all requests on homepage (empty state when none exist)
- [x] Create a new request with title and description
- [x] New request appears in list immediately
- [x] Edit own request and verify changes persist
- [x] Delete own request and verify it's removed
- [x] Other users cannot edit/delete your requests (UI hides buttons)
- [x] Non-authenticated users cannot see create/edit buttons

---

## Phase 4: Voting System 🗳️ ✅ COMPLETE
**Goal**: Implement voting functionality with constraints

**Tasks**:
- [x] Add vote count display to each request (fetch count from Supabase)
- [x] Create vote button for each request
  - [x] Disabled if not authenticated
  - [x] Disabled if user is the request author
  - [x] Disabled if user already voted
  - [x] Toggle behavior: click to vote, click again to remove vote
- [x] Implement vote create endpoint
  - [x] Insert vote into Supabase
  - [x] Enforce: user_id ≠ pattern_request user_id (RLS handles this)
  - [x] Handle duplicate vote error (unique constraint)
- [x] Implement vote remove endpoint
  - [x] Delete user's vote from Supabase
  - [x] Verify user owns the vote (RLS handles this)
- [x] Real-time vote count updates (manual refresh after voting)
- [x] Display vote status: "You voted ✓" or empty

**Verification**:
- [x] Vote count displays correctly on each request
- [x] Can vote for other users' requests
- [x] Cannot vote for own request (button disabled)
- [x] Cannot vote twice (button disabled after voting)
- [x] Can remove vote (vote count decreases)
- [x] Vote count updates after voting
- [x] Other users see updated vote count

---

## Phase 5: Validation & Testing 🧪
**Goal**: Comprehensive testing of all features

**Tasks**:
- [ ] Test empty inputs
  - Try creating request with empty title
  - Try creating request with empty description
  - Verify error messages display
- [ ] Test oversized inputs
  - Try title > 255 characters
  - Verify truncation or error message
  - Try very long descriptions
- [ ] Test duplicate votes
  - Attempt to vote twice on same request
  - Verify only one vote is recorded
- [ ] Test unauthorized access
  - Try editing another user's request (URL manipulation)
  - Try deleting another user's request (URL manipulation)
  - Try removing another user's vote
  - Verify denied access and error message
- [ ] Test with two separate accounts
  - User A creates request
  - User B votes on User A's request
  - User A cannot vote on their own request
  - Verify vote counts are correct
- [ ] Test on mobile devices
  - Verify responsive layout
  - Verify touch interactions work
  - Verify forms are readable
- [ ] Test edge cases
  - Delete request with votes (verify votes deleted)
  - Log out while editing
  - Rapid-click vote button
  - Refresh page during vote

**Verification**:
- [ ] All error messages are helpful and clear
- [ ] Form validation prevents invalid data submission
- [ ] Security constraints are enforced
- [ ] Mobile UI is usable
- [ ] No console errors during normal use
- [ ] No unhandled promise rejections

---

## Deployment & Beyond 🚀
- [ ] Deploy to Vercel (already done)
- [ ] Security review (Milestone 6)
- [ ] Performance monitoring
- [ ] User feedback collection

---

## Success Criteria
- ✅ Users can sign up and log in
- ✅ Users can create, read, update, delete their own requests
- ✅ Users can vote and remove votes from other users' requests
- ✅ Users cannot vote for their own requests
- ✅ Users cannot vote twice on the same request
- ✅ All permissions enforced at database level (RLS)
- ✅ No secrets in code or git history
- ✅ Responsive on mobile devices
- ✅ Zero unhandled errors in production logs
