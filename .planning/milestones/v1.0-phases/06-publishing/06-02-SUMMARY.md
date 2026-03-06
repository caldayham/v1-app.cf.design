---
plan: 06-02
phase: 06-publishing
status: complete
started: 2026-03-05
completed: 2026-03-05
---

# Plan 06-02: Public Site Foundation — Summary

## What was built
- Drizzle schema for `case_studies` table matching Supabase migration (no FK references to tables not in public site schema)
- Case study type definitions (Block, CaseStudyContent, JSONContent) adapted from admin app
- Revalidation API route at `/api/revalidate` — validates shared secret, revalidates both slug page and index
- CaseStudyPreview component copied from admin app — identical rendering for all block types

## Key decisions
- No foreign key references in Drizzle schema (engagements/users tables not defined in public site)
- Types use camelCase field names (Drizzle convention) vs admin app's snake_case (Supabase convention)
- CaseStudyPreview is a direct copy — intentional duplication over shared package (simpler for 2-4 user app)

## Key files

### Created
- `v3.material.cf.design/src/db/schema/case-studies.ts` — Drizzle table definition
- `v3.material.cf.design/src/types/case-studies.ts` — Type definitions
- `v3.material.cf.design/src/app/api/revalidate/route.ts` — ISR revalidation endpoint
- `v3.material.cf.design/src/components/case-studies/case-study-preview.tsx` — Block renderer

### Modified
- `v3.material.cf.design/src/db/schema/index.ts` — Added case-studies export

## Self-Check: PASSED
- [x] All tasks executed
- [x] Each task committed individually
- [x] TypeScript compiles without errors
- [x] Drizzle schema matches Supabase table structure
- [x] Revalidation route validates secret
