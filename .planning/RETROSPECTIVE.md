# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — MVP

**Shipped:** 2026-03-06
**Phases:** 9 | **Plans:** 35 | **Timeline:** 3 days

### What Was Built
- Secure Next.js 16 + Supabase foundation with RLS, role-based auth, invite flow
- 6-stage Kanban pipeline with drag-and-drop, engagement detail views, timelines, notes
- Image management — bulk upload, 7-category tagging, virtualized gallery, EXIF extraction
- Per-project P&L with precise decimal arithmetic via SQL RPC
- Block-based case study builder with image picker, draft/publish workflow
- ISR publishing pipeline to cf.design public site
- Mobile-optimized UX for all primary workflows (camera capture, note entry, transactions)

### What Worked
- **Server Actions + revalidatePath pattern** — consistent, simple mutation model across all features
- **Phase dependency ordering** — building foundation → pipeline → images → financials → builder → publishing → mobile followed natural data dependencies, no phase required rework of earlier phases
- **SQL RPC for financial aggregation** — precise NUMERIC(12,2) in Postgres eliminated floating point issues entirely
- **Presigned upload pattern** — client-direct-to-Storage kept server load minimal for image-heavy workflows
- **Gap closure phases (8, 9)** — audit-driven phases caught real issues (silent ISR failures, missing EXIF sorting)

### What Was Inefficient
- **Early phases lacked SUMMARY frontmatter** — `requirements_completed` and `one_liner` not tracked for Phases 1-6, creating documentation debt that the audit surfaced
- **REQUIREMENTS.md checkboxes not updated during execution** — 36 requirements showed `[ ] Pending` despite being implemented, had to be batch-fixed
- **ROADMAP.md phase checkboxes** — Phases 2, 3, 6 not marked `[x]` during execution, cosmetic but confusing
- **PUBL-02 scoping** — requirement assigned to admin app but actually belongs to public site codebase; should have been flagged during requirements definition

### Patterns Established
- `getUser()` never `getSession()` — server-side auth standard
- `requireAuth()` guard at top of every Server Action
- Image upload: extract EXIF first, then compress (compression strips metadata)
- Financial columns: always `NUMERIC(12,2)`, aggregate in SQL not JS
- Mobile: 44px minimum touch targets, `useIsMobile` hook for conditional rendering
- Verification: cite `file:line-range` for every claim, not just "exists"

### Key Lessons
1. **Track requirements completion during execution, not after** — batch-updating 36 checkboxes post-hoc is wasteful; update traceability as each plan completes
2. **Scope cross-codebase requirements at definition time** — PUBL-02 should have been split into admin-side (ISR trigger) and public-side (static generation) from the start
3. **Audit-driven gap closure works** — Phases 8 and 9 were born from the audit and caught real code-level issues that would have been bugs in production
4. **3 days from init to verified MVP is achievable** — with clear requirements, ordered phases, and parallel execution where possible

### Cost Observations
- Model mix: ~70% opus, ~20% sonnet, ~10% haiku (estimated)
- Sessions: ~10-12 sessions across 3 days
- Notable: Phases 1-7 executed fastest; gap closure phases (8-9) added verification rigor but minimal code

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Timeline | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | 3 days | 9 | Initial build — established all patterns |

### Cumulative Quality

| Milestone | Requirements | Satisfied | Coverage |
|-----------|-------------|-----------|----------|
| v1.0 | 43 | 42 | 97.7% |

### Top Lessons (Verified Across Milestones)

1. Track requirements completion during execution, not after
2. Audit before milestone completion catches real gaps
