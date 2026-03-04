# CF Design Admin — app.cf.design

## What This Is

An internal operating system for CF Design, a custom carpentry company in the California Bay Area (cf.design). A dashboard application combining CRM-style engagement pipeline tracking, project financial management, image documentation, and a visual case study builder with publishing to the public cf.design website. It replaces scattered manual workflows (markdown writing, image hunting, spreadsheet tracking) with a single purpose-built platform.

## Core Value

Make it effortless to capture project information as it happens (photos, costs, notes, milestones) so that when a project is complete, everything needed to publish a case study and review financials is already there.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Pipeline dashboard with Kanban board showing engagements across 6 stages (Interest → Consultation → Design → Build → Publication → Integration)
- [ ] Engagement detail view with timeline, client info, stage progression, notes, and linked assets
- [ ] Image management — upload, tag (before/during/after/detail/overview/diagram), timeline-sort, bulk upload, 200+ images per project
- [ ] Financial tracking — per-project P&L (revenue vs costs), business-wide cashflow charts, transaction logging
- [ ] Case study builder — drag-and-drop block editor (title, body, image, quote, container/columns), live preview, draft/publish workflow
- [ ] Publishing flow — save to Supabase, trigger ISR revalidation on cf.design, SEO-indexed static pages
- [ ] Authentication & authorization — Supabase Auth, admin vs team member roles, invite-based signup
- [ ] Responsive design — fully functional on mobile (job site logging) and desktop (office work)

### Out of Scope

- Client-facing portal — clients never log in
- Multi-tenant SaaS — this is for CF Design only
- Full accounting system — tracks revenue/costs for visibility, not tax-grade bookkeeping
- Gantt charts / project management — pipeline stages are the project management
- Social media scheduling — publication stage tracks what was published, doesn't automate posting
- Real-time chat — not core to the platform
- Video posts — storage/bandwidth costs, defer to future
- OAuth login — email/password via Supabase Auth sufficient for v1

## Context

- **Existing ecosystem:** cf.design is the public-facing portfolio site (Next.js, likely using ISR). This admin app will share a Supabase instance for case study publishing.
- **User scale:** 2-4 concurrent users max. Not a multi-tenant SaaS — performance at scale is not a concern.
- **Content volume:** Projects may have 100-200+ photos each. Image management UX must handle this without degradation.
- **Mobile use case:** Team members log photos, notes, and costs from job sites on their phones. Logging workflow must be frictionless.
- **Case study workflow:** Currently painful — manual MDX writing, hunting for image URLs. The builder should make this a 15-minute task, not a multi-hour one.

## Constraints

- **Tech stack:** Next.js (App Router) + Supabase (Postgres + Auth + Storage + Realtime) — owner is most comfortable here
- **Hosting:** Vercel
- **UI direction:** Material-inspired, clean SaaS dashboard aesthetic. Brand colors derived from cf.design (dark sidebar #121212, light surface #F5F5F4, accent #4A5D4F, secondary #8C7A6B)
- **Typography:** Sans-serif (Roboto or Inter), no serifs — this is a tool
- **SEO:** Published case studies must be fully indexable by Google via ISR/static generation on cf.design
- **Images:** Must handle 200+ photos per project without performance degradation

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Next.js + Supabase stack | Owner's expertise, covers all needs (DB, auth, storage, realtime) | — Pending |
| 6-stage pipeline model | Matches actual business workflow from prospect to retrospective | — Pending |
| Block-based case study editor | Simpler than full WYSIWYG, maps well to cf.design's content model | — Pending |
| ISR publishing via revalidation API | Static pages for SEO, on-demand updates when case studies change | — Pending |
| Supabase Storage for images | Co-located with DB, CDN included, simplifies auth for uploads | — Pending |

---
*Last updated: 2026-03-04 after initialization*
