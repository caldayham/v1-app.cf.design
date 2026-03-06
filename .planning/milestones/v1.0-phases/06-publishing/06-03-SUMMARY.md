---
plan: 06-03
phase: 06-publishing
status: complete
started: 2026-03-05
completed: 2026-03-05
---

# Plan 06-03: Public Case Study Pages with SEO — Summary

## What was built
- Data access layer (`src/lib/data/case-studies.ts`) with functions for querying published case studies, extracting meta descriptions, and extracting OG images
- Case study detail page (`/case-studies/[slug]`) with generateMetadata for SEO, JSON-LD Article structured data, SiteHeader, and CaseStudyPreview rendering
- Case studies index page (`/case-studies`) listing all published studies in a responsive grid with thumbnails, titles, dates, and description previews

## Key decisions
- Used `as CaseStudyContent` cast for JSONB content from Drizzle (stored as unknown)
- Description truncation at word boundary (~160 chars) for SEO meta description
- Index page matches public site visual patterns: arch-black hero, arch-mineral accents, font-serif headings
- 404 via `notFound()` for unpublished or non-existent slugs
- Footer says "cf.design" (not "material.cf.design") to match case study publishing context

## Key files

### Created
- `v3.material.cf.design/src/lib/data/case-studies.ts` — Data access + SEO helpers
- `v3.material.cf.design/src/app/case-studies/[slug]/page.tsx` — Detail page with SEO
- `v3.material.cf.design/src/app/case-studies/page.tsx` — Index listing page

## Self-Check: PASSED
- [x] All tasks executed
- [x] Each task committed individually
- [x] TypeScript compiles without errors
- [x] generateMetadata returns title, description, OG tags
- [x] JSON-LD Article structured data included
- [x] notFound() for missing/unpublished slugs
