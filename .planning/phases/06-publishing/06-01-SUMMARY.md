---
plan: 06-01
phase: 06-publishing
status: complete
started: 2026-03-05
completed: 2026-03-05
---

# Plan 06-01: Publish/Unpublish Server Actions — Summary

## What was built
- Cross-app ISR revalidation helper (`src/lib/revalidation.ts`) that POSTs to the public site's `/api/revalidate` endpoint with shared secret
- `publishCaseStudy` server action that sets status to 'published', sets published_at timestamp, and triggers revalidation
- `unpublishCaseStudy` server action that reverts to 'draft', clears published_at, and triggers revalidation

## Key decisions
- Revalidation is best-effort: never throws, publish/unpublish always succeeds even if revalidation fails
- 10-second timeout on revalidation requests via AbortController
- Null slug handled gracefully (skips revalidation if slug is empty)

## Key files

### Created
- `src/lib/revalidation.ts` — triggerRevalidation() helper

### Modified
- `src/app/(dashboard)/case-studies/actions.ts` — added publishCaseStudy, unpublishCaseStudy

## Self-Check: PASSED
- [x] All tasks executed
- [x] Each task committed individually
- [x] TypeScript compiles without errors
- [x] Both actions use requireAuth() for authorization
- [x] Revalidation failure handled gracefully
