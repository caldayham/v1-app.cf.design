# Milestones

## v1.0 MVP (Shipped: 2026-03-06)

**Phases completed:** 9 phases, 35 plans
**Timeline:** 3 days (2026-03-04 → 2026-03-06)
**Stats:** 8,130 LOC TypeScript, 220 files, 101 commits
**Requirements:** 42/43 satisfied

**Key accomplishments:**
- Secure foundation with Next.js 16, Supabase Auth, RLS policies, and role-based access (admin/team member)
- 6-stage Kanban pipeline with drag-and-drop, engagement detail views, timelines, notes, and contacts
- Image management at scale — bulk upload, 7-category tagging, virtualized gallery for 200+ photos, EXIF date extraction
- Per-project financial tracking with precise decimal arithmetic via SQL RPC aggregation
- Block-based case study builder with drag-and-drop editor, image picker from engagement photos, draft save
- Publish-to-production pipeline — ISR revalidation to cf.design, publish/unpublish in seconds
- Mobile-first field use — responsive sidebar, Kanban list view, camera capture, sticky note bar

**Known Gaps:**
- PUBL-02 (static SEO pages on cf.design) — scoped to public site codebase (`v3.material.cf.design`), admin app's ISR trigger responsibility fulfilled

**Git range:** `481b230` → `9f30961`

---

