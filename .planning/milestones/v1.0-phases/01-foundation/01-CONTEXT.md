# Phase 1: Foundation - Context

**Gathered:** 2026-03-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Secure deployable skeleton: Next.js App Router project with Supabase integration (auth, database schema, RLS), dashboard shell layout (dark sidebar + light content area), and role-based access control (admin vs team member). No feature UI beyond the shell and login flow.

</domain>

<decisions>
## Implementation Decisions

### Dashboard Shell Layout
- Dark sidebar (#121212) always visible on desktop, collapsible hamburger on mobile
- Light content area (#F5F5F4) as main workspace
- Sidebar contains navigation links for all future sections (Pipeline, Images, Financials, Case Studies, Settings) — links exist but non-foundation pages show "Coming soon" placeholder
- Brand accent color #4A5D4F for active nav states and primary actions
- Sans-serif typography (Inter) throughout — this is a productivity tool, not a portfolio

### Authentication Flow
- Supabase Auth with email/password only — no OAuth, no magic links
- Login page is the only public route; everything else requires authentication
- Invite-based signup: admin sends email invite, recipient completes signup with password
- Session handled via @supabase/ssr with middleware for token refresh
- Server-side auth uses `getUser()` (not `getSession()`) per Supabase security guidance

### Role-Based Access
- Two roles: admin and team_member stored in a `users` table (not Supabase auth metadata)
- Admin: full access to everything
- Team member: can log activity, upload photos, add notes, update engagement status. Cannot publish case studies, view full financials, or manage settings
- Role checked server-side on every protected action — never trust client-only role checks

### Database Schema
- All core tables created in this phase: engagements, contacts, engagement_notes, engagement_images, transactions, case_studies, users
- RLS enabled on every table from day one with role-aware policies
- Financial columns use NUMERIC(12,2) — no floating point for money
- Case study content stored as versioned JSONB: `{ version: 1, blocks: [...] }`
- Image metadata lives in `engagement_images` table — Supabase Storage `list()` is NOT used for querying images

### Claude's Discretion
- Exact Supabase migration file structure and naming
- Middleware implementation details
- Loading states and error page designs
- Component library setup (shadcn/ui configuration)
- Tailwind theme configuration approach

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- None — greenfield project

### Established Patterns
- None — this phase establishes the foundational patterns all other phases will follow

### Integration Points
- cf.design public site shares the same Supabase project — schema must account for `case_studies` table being readable by both apps
- Vercel hosting — environment variables for Supabase URL and keys configured in Vercel dashboard

</code_context>

<specifics>
## Specific Ideas

- Material UI inspired aesthetic — card-based layouts, clear hierarchy, consistent spacing. Brand-congruent with cf.design but optimized for productivity
- Color palette from SEED.md: primary dark #121212, surface #F5F5F4, accent #4A5D4F, secondary #8C7A6B, borders #E5E4E2
- Standard Material palette for status colors (success green, warning amber, error red, info blue)
- Reduced padding compared to cf.design — optimized for information density

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-03-04*
