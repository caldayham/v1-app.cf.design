# CF Design Admin — app.cf.design

## What This Is

An internal operating system for CF Design, a custom carpentry company in the California Bay Area (cf.design). A dashboard application combining CRM-style engagement pipeline tracking, project financial management, image documentation, and a visual case study builder with publishing to the public cf.design website. Replaces scattered manual workflows (markdown writing, image hunting, spreadsheet tracking) with a single purpose-built platform. Shipped as v1.0 with 8,130 lines of TypeScript across 9 phases.

## Core Value

Make it effortless to capture project information as it happens (photos, costs, notes, milestones) so that when a project is complete, everything needed to publish a case study and review financials is already there.

## Requirements

### Validated

- ✓ Pipeline dashboard with Kanban board showing engagements across 6 stages — v1.0
- ✓ Engagement detail view with timeline, client info, stage progression, notes, and linked assets — v1.0
- ✓ Image management — upload, tag, timeline-sort, bulk upload, 200+ images per project — v1.0
- ✓ Financial tracking — per-project P&L (revenue vs costs), transaction logging with precise decimals — v1.0
- ✓ Case study builder — drag-and-drop block editor (title, body, image, quote, columns), live preview, draft/publish — v1.0
- ✓ Publishing flow — save to Supabase, trigger ISR revalidation on cf.design — v1.0
- ✓ Authentication & authorization — Supabase Auth, admin vs team member roles, invite-based signup — v1.0
- ✓ Responsive design — fully functional on mobile (job site logging) and desktop (office work) — v1.0

### Active

- [ ] Business-wide cashflow charts (monthly/quarterly revenue vs costs across all engagements)
- [ ] Revenue trends and project profitability comparisons
- [ ] Timeline-sorted gallery with stage boundary markers
- [ ] One-click case study scaffold from engagement data
- [ ] Full-text search across engagements
- [ ] Published case studies as static pages with SEO on cf.design (PUBL-02 — public site scope)

### Out of Scope

- Client-facing portal — clients never log in
- Multi-tenant SaaS — this is for CF Design only
- Full accounting system — tracks revenue/costs for visibility, not tax-grade bookkeeping
- Gantt charts / project management — pipeline stages are the project management
- Social media scheduling — publication stage tracks what was published, doesn't automate posting
- Real-time collaboration — 2-4 users max, last-write-wins sufficient
- Video support — storage/bandwidth costs, Supabase Storage not a video CDN
- OAuth / SSO login — email/password via Supabase Auth sufficient for invite-based team

## Context

Shipped v1.0 with 8,130 LOC TypeScript/TSX across 220 files.
Tech stack: Next.js 16 (App Router), Supabase (Postgres + Auth + Storage), Tailwind v4, shadcn/ui.
Built in 3 days (2026-03-04 → 2026-03-06), 9 phases, 35 plans, 101 commits.
42/43 requirements satisfied — PUBL-02 (static SEO pages) belongs to public site codebase.
Key patterns: Server Actions + RLS for all mutations, presigned upload for images, SQL RPC for financial aggregation, ISR revalidation for publishing.

## Constraints

- **Tech stack:** Next.js 16 (App Router) + Supabase (Postgres + Auth + Storage) — owner's expertise
- **Hosting:** Vercel
- **UI direction:** Material-inspired, dark sidebar #121212, light surface #F5F5F4, accent #4A5D4F, secondary #8C7A6B
- **Typography:** Inter (sans-serif)
- **SEO:** Published case studies fully indexable via ISR/static generation on cf.design
- **Images:** Handles 200+ photos per project with virtualized gallery
- **Note:** Next.js 16 deprecated middleware.ts → proxy.ts; migration needed before Next.js 17

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Next.js + Supabase stack | Owner's expertise, covers all needs (DB, auth, storage, realtime) | ✓ Good — all features built on this stack |
| 6-stage pipeline model | Matches actual business workflow from prospect to retrospective | ✓ Good — natural fit for engagement tracking |
| Block-based case study editor | Simpler than full WYSIWYG, maps well to cf.design's content model | ✓ Good — 7 block types cover all content needs |
| ISR publishing via revalidation API | Static pages for SEO, on-demand updates when case studies change | ✓ Good — publish/unpublish works in seconds |
| Supabase Storage for images | Co-located with DB, CDN included, simplifies auth for uploads | ✓ Good — presigned upload pattern works well |
| `getUser()` never `getSession()` | Server-side auth security best practice | ✓ Good — consistent auth pattern across all actions |
| SQL RPC for financial aggregation | Precise NUMERIC(12,2) arithmetic, no JS floating point | ✓ Good — zero rounding errors |
| EXIF extraction before compression | Compression strips metadata; extract DateTimeOriginal first | ✓ Good — photos sort by actual capture date |
| Server Actions + revalidatePath | Collocated mutations with automatic cache invalidation | ✓ Good — simple, consistent pattern |
| PUBL-02 scoped to public site | Admin app triggers revalidation; static generation lives in public site repo | ⚠️ Revisit — needs implementation in v3.material.cf.design |

---
*Last updated: 2026-03-06 after v1.0 milestone*
