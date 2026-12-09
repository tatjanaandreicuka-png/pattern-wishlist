# Pattern Wishlist - Approved Product Scope

## Overview
A community application where users can request garment patterns and vote for patterns they would like to see developed.

## User Capabilities

### Authentication & Access
- Sign up with email and password
- Log in with email and password
- Log out
- Visitors can view requests without authentication

### Pattern Requests (CRUD)
- **View**: All published pattern requests (public, no auth required)
- **Create**: New requests with title and description (auth required)
- **Edit**: Only their own requests (auth required)
- **Delete**: Only their own requests (auth required)

### Voting System
- **Vote**: For other users' requests (cannot vote for own requests, auth required)
- **Remove Vote**: Remove their own vote from a request (auth required)
- **View Votes**: See total vote count per request (public, no auth required)
- **Vote Constraints**: 
  - Each user can vote only once per request
  - Users cannot vote for their own requests
  - Deleting a request deletes its associated votes

## Security & Ownership Rules

**Authentication & Authorization**
- Supabase-managed auth.users table
- Enforce all permission rules at database level using Row Level Security (RLS)
- Frontend controls are NOT sufficient; RLS policies are mandatory

**Ownership & Permissions**
- Users can edit only their own requests
- Users can delete only their own requests
- Users cannot vote for their own requests
- Users cannot vote multiple times on the same request
- Users can remove only their own votes

**Data Protection**
- Deleting a request must cascade-delete its associated votes
- Never expose private user data beyond email

## Database Tables
- `auth.users` (Supabase-managed)
- `pattern_requests`
- `votes`

## Out of Scope (Not Today)
- Image uploads
- AI-generated patterns
- Pattern downloads
- Payments and subscriptions
- Comments
- User profiles
- Categories and filters
- Advanced search
- Email notifications
- Admin dashboard
- Social login
- External integrations
