# Requirements: CF Design Admin

**Defined:** 2026-03-04
**Core Value:** Make it effortless to capture project information as it happens so that when a project is complete, everything needed to publish a case study and review financials is already there.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Foundation

- [x] **FOUN-01**: App initializes with Next.js App Router, Supabase client configured, and base layout (dark sidebar + light content area)
- [x] **FOUN-02**: Supabase database schema deployed with all core tables (engagements, contacts, engagement_notes, engagement_images, transactions, case_studies, users)
- [x] **FOUN-03**: RLS policies enforced on every table with role-based access (admin vs team member)

### Authentication

- [x] **AUTH-01**: Admin can invite team members via email
- [x] **AUTH-02**: User can log in with email and password via Supabase Auth
- [x] **AUTH-03**: User session persists across browser refresh
- [x] **AUTH-04**: Admin has full access; team members cannot publish case studies, view full financials, or manage settings
- [x] **AUTH-05**: Unauthenticated users are redirected to login

### Pipeline

- [x] **PIPE-01**: User can view all engagements as a Kanban board organized by 6 stages (Interest, Consultation, Design, Build, Publication, Integration)
- [x] **PIPE-02**: User can create a new engagement with client name and contact info
- [x] **PIPE-03**: User can drag an engagement card between stages to advance or revert it
- [x] **PIPE-04**: Engagement cards show client name, project type, days in stage, and last activity
- [x] **PIPE-05**: User can filter engagements by stage

### Engagement Detail

- [x] **ENGD-01**: User can view a detail page for any engagement with all linked data
- [x] **ENGD-02**: Detail page shows an auto-generated timeline of all activity (notes, uploads, stage changes, transactions)
- [x] **ENGD-03**: User can view and edit client information (name, phone, email, address)
- [x] **ENGD-04**: User can add timestamped notes to an engagement
- [x] **ENGD-05**: Detail page shows stage progression history with dates

### Image Management

- [x] **IMGM-01**: User can upload photos to a specific engagement from desktop or mobile
- [x] **IMGM-02**: User can bulk upload multiple photos at once (20-50 images)
- [x] **IMGM-03**: User can tag photos with categories (before, during, after, detail, overview, diagram, client-facing)
- [x] **IMGM-04**: User can view a gallery of all photos for an engagement with thumbnail grid
- [x] **IMGM-05**: User can filter gallery by tag
- [x] **IMGM-06**: Photos are sorted by upload date / photo taken date
- [x] **IMGM-07**: Gallery handles 200+ images per project without performance degradation

### Financial Tracking

- [x] **FINC-01**: Admin can log financial transactions (invoices, material costs, labor, subcontractor payments) per engagement
- [x] **FINC-02**: Each transaction has date, description, amount, and category (revenue or cost)
- [x] **FINC-03**: Admin can view per-project P&L summary (total revenue vs total costs, margin)
- [x] **FINC-04**: Financial data uses precise decimal arithmetic (no floating point rounding)

### Case Study Builder

- [x] **CSED-01**: Admin can create a new case study linked to an engagement
- [x] **CSED-02**: Editor supports block types: title/heading (H1-H3), body text (bold, underline, links), image with caption, quote/blockquote, container/columns (2-column layout)
- [x] **CSED-03**: Admin can drag-and-drop to reorder blocks
- [x] **CSED-04**: Image blocks suggest photos from the linked engagement's uploaded images
- [x] **CSED-05**: Admin can save a case study as draft
- [x] **CSED-06**: Admin can preview the case study before publishing
- [x] **CSED-07**: Block content stored as versioned JSONB in Supabase

### Publishing

- [x] **PUBL-01**: Admin can publish a case study, which saves content to Supabase and triggers ISR revalidation on cf.design
- [~] **PUBL-02**: Published case studies appear as statically generated pages on cf.design with full SEO (meta tags, structured data) — *Moved to public site scope (`v3.material.cf.design`); admin app's ISR trigger responsibility fulfilled*
- [x] **PUBL-03**: Admin can unpublish a case study (reverts to draft, triggers revalidation)

### Responsive Design

- [x] **RESP-01**: Sidebar navigation collapses on mobile
- [x] **RESP-02**: Kanban board is usable on mobile (horizontal scroll or list view)
- [x] **RESP-03**: Image upload works from mobile camera and photo library
- [x] **RESP-04**: Note entry and transaction logging are frictionless on mobile

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Business Intelligence

- **BINT-01**: Admin can view business-wide cashflow chart (monthly/quarterly revenue vs costs across all engagements)
- **BINT-02**: Admin can view revenue trends and project profitability comparisons

### Enhanced Gallery

- **GALL-01**: Timeline-sorted gallery with stage boundary markers showing visual project history
- **GALL-02**: Stage-aware image organization (photos automatically tagged with engagement stage at upload time)

### Editor Enhancements

- **EDIT-01**: One-click case study scaffold from engagement data (pre-populate blocks from uploaded images and notes)
- **EDIT-02**: Live side-by-side preview pane in editor

### Search & Filter

- **SRCH-01**: Full-text search across engagements by client name, project name, or notes
- **SRCH-02**: Advanced filters (date range, project type, financial status)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Client-facing portal | Clients never log in — tripling auth complexity for 2-4 internal users |
| Multi-tenant SaaS | This is for CF Design only — fundamentally changes data model and auth |
| Full accounting / invoicing | Visibility layer, not tax-grade bookkeeping — use QuickBooks for that |
| Gantt charts / scheduling | Pipeline stages are the project management |
| Social media scheduling | Publication stage tracks what was published, doesn't automate posting |
| Real-time collaboration | 2-4 users max — collision probability near zero; last-write-wins sufficient |
| Video support | Storage/bandwidth costs; Supabase Storage is not a video CDN |
| OAuth / SSO login | Email/password via Supabase Auth sufficient for invite-based 4-person team |
| AI image auto-tagging | Manual tagging on 6-category taxonomy is fast enough; adds API costs and non-deterministic results |
| Email integration | Most engagement communication happens in person or via phone |
| Automated reminders | Stale engagement indicator (days in stage) sufficient for 2-4 users |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUN-01 | Phase 1 | Complete |
| FOUN-02 | Phase 1 | Complete |
| FOUN-03 | Phase 1 | Complete |
| AUTH-01 | Phase 1 | Complete |
| AUTH-02 | Phase 1 | Complete |
| AUTH-03 | Phase 1 | Complete |
| AUTH-04 | Phase 1 | Complete |
| AUTH-05 | Phase 1 | Complete |
| PIPE-01 | Phase 2 | Complete |
| PIPE-02 | Phase 2 | Complete |
| PIPE-03 | Phase 2 | Complete |
| PIPE-04 | Phase 2 | Complete |
| PIPE-05 | Phase 2 | Complete |
| ENGD-01 | Phase 2 | Complete |
| ENGD-02 | Phase 2 | Complete |
| ENGD-03 | Phase 2 | Complete |
| ENGD-04 | Phase 2 | Complete |
| ENGD-05 | Phase 2 | Complete |
| IMGM-01 | Phase 3 | Complete |
| IMGM-02 | Phase 3 | Complete |
| IMGM-03 | Phase 3 | Complete |
| IMGM-04 | Phase 3 | Complete |
| IMGM-05 | Phase 3 | Complete |
| IMGM-06 | Phase 8 | Complete |
| IMGM-07 | Phase 3 | Complete |
| FINC-01 | Phase 4 | Complete |
| FINC-02 | Phase 4 | Complete |
| FINC-03 | Phase 4 | Complete |
| FINC-04 | Phase 4 | Complete |
| CSED-01 | Phase 5 | Complete |
| CSED-02 | Phase 5 | Complete |
| CSED-03 | Phase 5 | Complete |
| CSED-04 | Phase 5 | Complete |
| CSED-05 | Phase 5 | Complete |
| CSED-06 | Phase 5 | Complete |
| CSED-07 | Phase 5 | Complete |
| PUBL-01 | Phase 8 | Complete |
| PUBL-02 | Phase 6 | Out of scope (public site) |
| PUBL-03 | Phase 8 | Complete |
| RESP-01 | Phase 9 | Complete |
| RESP-02 | Phase 9 | Complete |
| RESP-03 | Phase 9 | Complete |
| RESP-04 | Phase 9 | Complete |

**Coverage:**
- v1 requirements: 43 total
- Complete: 42
- Out of scope (public site): 1 (PUBL-02)
- Mapped to phases: 43
- Unmapped: 0

---
*Requirements defined: 2026-03-04*
*Last updated: 2026-03-06 — checkboxes and traceability updated from v1.0 audit results*
