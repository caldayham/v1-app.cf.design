# Roadmap: CF Design Admin

## Overview

Seven phases take the app from secure skeleton to fully published case study pipeline. Foundation and auth ship together because nothing can be safely deployed without both. The engagement record is the root entity — pipeline, images, finances, and case studies all depend on it, so it comes second. Images and financial tracking can be built in sequence before the case study builder, which requires both. Publishing closes the loop from builder to public site. Mobile polish is addressed last as a hardening pass now that all workflows exist.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - Secure app skeleton with auth, database schema, RLS, and dashboard shell (completed 2026-03-04)
- [x] **Phase 2: Pipeline & Engagement** - Kanban board with 6-stage drag-and-drop and full engagement detail view (completed 2026-03-04)
- [x] **Phase 3: Image Management** - Bulk photo upload, tagging, and virtualized gallery for 200+ images (completed 2026-03-04)
- [x] **Phase 4: Financial Tracking** - Per-project transaction log and P&L summary with precise decimal arithmetic (completed 2026-03-05)
- [x] **Phase 5: Case Study Builder** - Block-based editor with versioned JSONB content, image browsing, and draft save (completed 2026-03-05)
- [x] **Phase 6: Publishing** - Draft-to-published workflow with ISR revalidation to cf.design public site (completed 2026-03-05)
- [x] **Phase 7: Mobile Polish** - Mobile UX hardening across all primary workflows (completed 2026-03-05)
- [x] **Phase 8: Publishing & Image Fixes** - Fix ISR revalidation error handling and add EXIF taken_at extraction, verify Phase 6 (completed 2026-03-05)
- [x] **Phase 9: Mobile Verification** - Formal verification of Phase 7 mobile requirements (completed 2026-03-05)

## Phase Details

### Phase 1: Foundation
**Goal**: A secure, deployable application skeleton exists — users can authenticate, roles are enforced, and the complete database schema is in place before any feature data is written
**Depends on**: Nothing (first phase)
**Requirements**: FOUN-01, FOUN-02, FOUN-03, AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05
**Success Criteria** (what must be TRUE):
  1. User can log in with email and password and land on the dashboard
  2. User session persists across browser refresh without re-login
  3. Unauthenticated requests to any dashboard route redirect to the login page
  4. Admin can invite a new team member via email and that member can complete signup
  5. Team member attempting to access admin-only areas (financials, settings) is blocked
**Plans**: TBD

### Phase 2: Pipeline & Engagement
**Goal**: The primary daily workflow is functional — users can track all engagements across 6 pipeline stages and view complete detail for any engagement
**Depends on**: Phase 1
**Requirements**: PIPE-01, PIPE-02, PIPE-03, PIPE-04, PIPE-05, ENGD-01, ENGD-02, ENGD-03, ENGD-04, ENGD-05
**Success Criteria** (what must be TRUE):
  1. User can see all engagements as a Kanban board with columns for all 6 stages
  2. User can drag an engagement card to a new stage and the change persists immediately (optimistic update, no visible lag)
  3. User can create a new engagement with client name and contact info in under 30 seconds
  4. User can open an engagement detail page and see a complete activity timeline of notes, stage changes, and uploads
  5. User can add a timestamped note to an engagement from the detail page
**Plans**: TBD

### Phase 3: Image Management
**Goal**: Team members can capture and organize job site photos from their phones, and the gallery remains performant at 200+ images per project
**Depends on**: Phase 2
**Requirements**: IMGM-01, IMGM-02, IMGM-03, IMGM-04, IMGM-05, IMGM-06, IMGM-07
**Success Criteria** (what must be TRUE):
  1. User can upload a single photo or bulk-select 20-50 photos from a desktop browser or mobile camera
  2. User can assign one or more tags (before, during, after, detail, overview, diagram, client-facing) to any photo
  3. User can view all photos for an engagement in a thumbnail grid filtered by tag
  4. Gallery with 200+ photos loads and scrolls without visible performance degradation
**Plans**: TBD

### Phase 4: Financial Tracking
**Goal**: Admin can log every financial transaction for a project and immediately see whether that project is profitable
**Depends on**: Phase 2
**Requirements**: FINC-01, FINC-02, FINC-03, FINC-04
**Success Criteria** (what must be TRUE):
  1. Admin can log a transaction (invoice, material cost, labor, subcontractor) with date, description, amount, and category
  2. Admin can view a per-project P&L summary showing total revenue, total costs, and margin with no rounding errors
  3. Transaction amounts stored and displayed use precise decimal values (no floating-point drift visible in totals)
**Plans**: TBD

### Phase 5: Case Study Builder
**Goal**: Admin can compose a structured case study from blocks, selecting images from the linked engagement's photo library, and save it as a draft
**Depends on**: Phase 3, Phase 4
**Requirements**: CSED-01, CSED-02, CSED-03, CSED-04, CSED-05, CSED-06, CSED-07
**Success Criteria** (what must be TRUE):
  1. Admin can create a new case study linked to an engagement and add title, body, image, quote, and column blocks
  2. Admin can reorder blocks by dragging them without losing content
  3. Image blocks display a picker showing photos already uploaded to the linked engagement
  4. Admin can save a draft and return to it later without losing any content
  5. Admin can preview the case study before publishing to see how it will appear on cf.design
**Plans**: TBD

### Phase 6: Publishing
**Goal**: Admin can publish a completed case study to the public cf.design site and have it appear as a fully SEO-indexed static page within seconds
**Depends on**: Phase 5
**Requirements**: PUBL-01, PUBL-02, PUBL-03
**Success Criteria** (what must be TRUE):
  1. Admin can publish a case study and it becomes publicly accessible on cf.design within seconds of clicking Publish
  2. Published case study page has correct meta tags and structured data visible in page source
  3. Admin can unpublish a case study and it is removed from the public site without a full rebuild
**Plans**: TBD

### Phase 7: Mobile Polish
**Goal**: Every primary workflow (logging photos, notes, and transactions from a job site) is frictionless on a mobile phone
**Depends on**: Phase 6
**Requirements**: RESP-01, RESP-02, RESP-03, RESP-04
**Success Criteria** (what must be TRUE):
  1. Sidebar navigation collapses into a usable mobile menu on small screens
  2. Kanban board is usable on mobile via horizontal scroll or a list fallback
  3. Photo upload works directly from the mobile camera and photo library without requiring a desktop
  4. Adding a note or logging a transaction from a phone takes no more taps than from a desktop

**Plans**: TBD

### Phase 8: Publishing & Image Fixes
**Goal**: Close code-level gaps in ISR revalidation and image sorting, then formally verify Phase 6 publishing requirements
**Depends on**: Phase 6, Phase 3
**Requirements**: PUBL-01, PUBL-03, IMGM-06
**Gap Closure:** Closes gaps from audit
**Success Criteria** (what must be TRUE):
  1. PublishButton surfaces revalidation failures to the user (no silent success when ISR fails)
  2. Image upload extracts EXIF taken_at date so photos sort by actual capture date
  3. Phase 6 VERIFICATION.md exists confirming PUBL-01, PUBL-03 pass
**Plans:** 2/2 plans complete
- [ ] 08-01-PLAN.md — ISR revalidation error surfacing + EXIF taken_at extraction
- [ ] 08-02-PLAN.md — Phase 6 formal verification (PUBL-01, PUBL-03)

### Phase 9: Mobile Verification
**Goal**: Formally verify Phase 7 mobile requirements confirmed by integration checker
**Depends on**: Phase 7
**Requirements**: RESP-01, RESP-02, RESP-03, RESP-04
**Gap Closure:** Closes gaps from audit
**Success Criteria** (what must be TRUE):
  1. Phase 7 VERIFICATION.md exists confirming RESP-01, RESP-02, RESP-03, RESP-04 pass
  2. All mobile UX patterns verified against success criteria
**Plans:** 1/1 plans complete
- [ ] 09-01-PLAN.md — Inspect source files, write 07-VERIFICATION.md with line-level evidence for RESP-01 through RESP-04

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 0/TBD | Complete    | 2026-03-04 |
| 2. Pipeline & Engagement | 0/TBD | Complete    | 2026-03-04 |
| 3. Image Management | 0/TBD | Complete    | 2026-03-04 |
| 4. Financial Tracking | 0/TBD | Complete    | 2026-03-05 |
| 5. Case Study Builder | 0/TBD | Complete    | 2026-03-05 |
| 6. Publishing | 0/TBD | Complete    | 2026-03-05 |
| 7. Mobile Polish | 0/TBD | Complete    | 2026-03-05 |
| 8. Publishing & Image Fixes | 2/2 | Complete   | 2026-03-05 |
| 9. Mobile Verification | 1/1 | Complete   | 2026-03-05 |
