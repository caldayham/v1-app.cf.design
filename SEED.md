# CF Design Admin — app.cf.design

## What This Is

An internal operating system for CF Design, a custom carpentry company in the California Bay Area (cf.design). This is a dashboard application that combines CRM-style engagement pipeline tracking, project financial management, image documentation, and a visual case study builder with publishing to the public cf.design website. It replaces scattered manual workflows (markdown writing, image hunting, spreadsheet tracking) with a single purpose-built platform.

## Core Value

Make it effortless to capture project information as it happens (photos, costs, notes, milestones) so that when a project is complete, everything needed to publish a case study and review financials is already there.

## Who Uses This

- **Owner/Admin** — Full access: pipeline management, financials, publishing, settings
- **Team members (1-2)** — Limited roles: can log activity, upload photos, add notes, update project status. Cannot publish case studies, view full financials, or manage settings

## The Problem Today

1. **Case studies are painful** — Writing MDX by hand, hunting for image URLs in a sea of uploads, formatting content blocks manually. This friction means case studies don't get written promptly after project completion.
2. **No single source of truth** — Project status, client info, costs, invoices, and photos live in different places (or the owner's head).
3. **Financial visibility is manual** — No at-a-glance view of per-project profitability or business-wide cashflow.
4. **Image chaos** — Project photos aren't organized by project, stage, or timeline. Finding the right photo for a case study means scrolling through everything.

## Engagement Pipeline

Every client interaction follows this lifecycle. The pipeline view is the operational backbone of the app.

### Stage 1: Interest
- **Qualifies when:** Prospect has shown interest and provided contact information
- **Action items:** Make first contact, build rapport, understand problem, schedule consultation
- **Data captured:** Contact info, source/referral, initial inquiry details, date of first contact

### Stage 2: Consultation
- **Qualifies when:** Consultation is booked
- **Action items:** Build rapport, understand problem deeper, measure/scan site, understand client preferences, decision drivers, and boundary conditions
- **Data captured:** Site measurements, client preferences, consultation notes, photos of existing space

### Stage 3: Design
- **Qualifies when:** Belief that a profitable-enough job can be assembled from the engagement
- **Action items:** Build a design and assemble a job profile that solves the client's problem and creates alpha for the company system
- **Data captured:** Design files/diagrams, job spec, cost estimates, proposed timeline, pricing

### Stage 4: Build
- **Qualifies when:** Client has agreed to job spec and paid initiation payment
- **Action items:** Build the project to or above spec while maintaining a happy client, communicate clearly, document rigorously, don't be wasteful
- **Data captured:** Progress photos (tagged: before/during/after with timeline), material costs, labor hours, dated invoice payments, dated costs/purchases, milestone completions, client communications

### Stage 5: Publication
- **Qualifies when:** Job is built and paid in full
- **Action items:** Write case study and publish, publish on active social media platforms, solicit public reviews/testimonials from client and general feedback
- **Data captured:** Case study content, published URLs, client testimonials, review links

### Stage 6: Integration
- **Qualifies when:** Job-associated interactions with the client are done
- **Action items:** Review successes, failures, pitfalls, sticking points, financials. Take a meta look at the project and how it integrates with the business. Identify what could have been done better. Update SOPs to reflect changes.
- **Data captured:** Retrospective notes, lessons learned, SOP updates, final P&L summary

## Key Features

### Pipeline Dashboard
- Kanban-style board showing all engagements across pipeline stages
- Card view with key info: client name, project type, stage, next action, days in stage
- Quick filters: by stage, by date range, by project type
- Click into any engagement for full detail view

### Engagement Detail View
- Timeline of all activity (auto-generated from logged data)
- Client information panel
- Stage progression with dates (lead acquired, consultation booked, design started, build started, completed, final payment collected)
- Notes and communications log
- Linked photos, documents, invoices

### Image Management
- Upload photos to a specific engagement
- Auto-sort by upload date / photo taken date
- Tag system: before, during, after, detail, overview, diagram, client-facing
- Gallery view with thumbnails
- When building a case study, images are suggested from the project's uploaded photos
- Bulk upload support
- Must handle 100-200+ images per project

### Financial Tracking
- **Per-project P&L:** Revenue (dated invoice payments) vs costs (dated purchases/expenses), margin calculation
- **Business-wide cashflow:** Monthly/quarterly view across all engagements, when money comes in vs goes out
- **Dashboard charts:** Visual graphs of cashflow, revenue trends, project profitability
- Log individual transactions: invoices received, materials purchased, subcontractor payments, etc.

### Case Study Builder (Visual Block Editor)
- Drag-and-drop block editor for composing case studies
- **Available blocks:**
  - Title / Heading (H1, H2, H3)
  - Body text (rich text: bold, underline, links)
  - Image (single, with caption) — suggested from project's uploaded photos
  - Quote / Blockquote
  - Container / Layout (split into 2 columns)
- Live preview of how it will look on cf.design
- Narrative structure: situation/problem → approach/thinking → execution/learnings
- Save as draft, preview, publish
- Publishing writes to Supabase; triggers ISR revalidation on cf.design so the page is statically generated for SEO

### Authentication & Authorization
- Supabase Auth for login
- Role-based access:
  - **Admin:** Full access to everything
  - **Team member:** Can log activity, upload photos, add notes, update engagement status. Cannot publish, view full financials, or manage settings
- Invite-based signup (admin sends invite)

## Technical Architecture

### Stack
- **Framework:** Next.js (App Router)
- **Database & Auth:** Supabase (Postgres + Auth + Storage + Realtime)
- **Image storage:** Supabase Storage (with CDN)
- **Hosting:** Vercel
- **UI library:** Material-inspired component library (e.g., shadcn/ui or similar)

### Publishing Flow (Case Study → cf.design)
1. Admin composes case study in block editor
2. Clicks "Publish" — case study data saved to Supabase `case_studies` table
3. Admin app calls Next.js revalidation API on cf.design (`/api/revalidate?tag=case-studies`)
4. cf.design regenerates the case study page via ISR — full static HTML for Google indexing
5. Case study appears on cf.design with full SEO (meta tags, structured data, sitemap entry)

### Supabase Schema (High-Level)
- `engagements` — Core entity: client, stage, dates, status
- `contacts` — Client contact information
- `engagement_notes` — Timestamped notes/activity log
- `engagement_images` — Photos linked to engagement, with tags and timestamps
- `transactions` — Financial records (invoices, costs) linked to engagements
- `case_studies` — Published case study content (block JSON)
- `case_study_blocks` — Individual content blocks with ordering
- `users` — App users with roles

## Design Direction

### Aesthetic
- **Clean SaaS dashboard** — functional, high-density information display
- **Material UI inspired** — card-based layouts, clear hierarchy, consistent spacing
- **Brand-congruent with cf.design** — shares some DNA but optimized for productivity, not client-facing aesthetics

### Typography
- **Primary font:** Roboto or Inter (sans-serif) — clean, readable at all sizes
- **No serif fonts** — this is a tool, not a portfolio

### Color Palette (Derived from cf.design brand)
- **Primary dark:** #121212 (sidebar, headers — from arch-black)
- **Surface:** #F5F5F4 (main content area — from arch-concrete)
- **Accent:** #4A5D4F (primary actions, active states — from arch-mineral)
- **Secondary accent:** #8C7A6B (secondary elements — from arch-bronze)
- **Borders:** #E5E4E2 (cards, dividers — from arch-stone)
- **Text:** #1A1A1A on light, #E5E4E2 on dark
- Standard Material palette for status colors (success green, warning amber, error red, info blue)

### Layout
- **Sidebar navigation** — dark, always visible on desktop, collapsible on mobile
- **Main content area** — light background, cards for content grouping
- **Reduced padding** compared to cf.design — optimized for information density
- **Fully responsive** — must work well on both phone (job site logging) and laptop (office work)

## Constraints

- **Tech stack:** Next.js + Supabase (owner is most comfortable here)
- **Users:** 2-4 concurrent users max (not a multi-tenant SaaS)
- **Images:** Must handle 200+ photos per project without performance degradation
- **SEO:** Published case studies must be fully indexable by Google (ISR/static generation on cf.design)
- **Mobile:** Logging workflow must be frictionless on phone

## What "Done" Looks Like (v1)

1. Admin can log into the dashboard and see all engagements across pipeline stages
2. Admin can create a new engagement and move it through stages with dates
3. Admin can upload photos to a project, tagged and timeline-sorted
4. Admin can log financial transactions (invoices, costs) per project
5. Admin can see per-project P&L and business-wide cashflow charts
6. Admin can compose a case study using the block editor with project images suggested
7. Admin can publish a case study that appears on cf.design, fully SEO-indexed
8. Team members can log in with limited permissions
9. Everything works on mobile and desktop

## What This Is NOT

- Not a client-facing portal — clients never log in
- Not a multi-tenant SaaS — this is for CF Design only
- Not a full accounting system — tracks revenue/costs for visibility, not tax-grade bookkeeping
- Not a project management tool with Gantt charts — the pipeline stages are the project management
- Not a social media scheduler — publication stage tracks what was published, doesn't automate posting
