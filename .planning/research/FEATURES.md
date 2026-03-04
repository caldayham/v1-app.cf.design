# Feature Research

**Domain:** Internal admin dashboard — CRM pipeline + financial tracking + image management + case study publishing
**Researched:** 2026-03-04
**Confidence:** MEDIUM (domain patterns well-established; specific construction/carpentry niche has fewer direct comparisons)

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete or broken.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Kanban board with drag-and-drop stages | Every modern CRM (Pipedrive, Monday, HubSpot) does this — users won't accept a list view as primary pipeline interface | MEDIUM | 6 stages: Interest → Consultation → Design → Build → Publication → Integration. Cards must show client name, stage age, last activity |
| Engagement detail view | Can't manage a project without a dedicated record page for all linked data | MEDIUM | Timeline, client info, linked assets, notes, stage history, financial summary |
| Stage progression with history | Users need to see when something moved and why — required for accountability | LOW | Date-stamped transitions, optional notes on move |
| Notes / activity log per engagement | Standard in every CRM — missing = team has nowhere to capture institutional knowledge | LOW | Threaded or flat chronological log; rich text optional for v1 |
| Client information record | Contact name, phone, email, address, linked to one or more engagements | LOW | Minimal for this use case — no client portal, just reference data |
| Authentication with role-based access | Team members need to use the app but not all should have admin privileges | MEDIUM | Admin vs team member; invite flow; Supabase Auth covers this |
| Image upload per engagement | Core to the job site logging workflow — missing = team continues using iMessage threads | MEDIUM | Single and bulk upload; Supabase Storage. Must work on mobile. |
| Image tagging by category | Users expect to filter to "before" or "after" photos — untagged galleries degrade fast at 200+ images | LOW | Tag taxonomy: before / during / after / detail / overview / diagram |
| Image gallery view with filtering | Expected for any media-heavy app — chronological grid with tag filter | MEDIUM | Must handle 200+ images per project without performance degradation (virtualization required) |
| Per-project financial summary | P&L visibility is core stated need — without it the tool is just a Kanban board | MEDIUM | Revenue vs costs, running totals, not full accounting |
| Transaction log | Users expect to see the list of what was entered — not just totals | LOW | Date, description, amount, category (revenue/cost), linked engagement |
| Case study draft editor | The entire publish workflow depends on this — without an editor there is no case study | HIGH | Block-based: title block, body text, image, quote, container/columns |
| Draft / publish state for case studies | Users expect content to have a draft state before going live — shipping directly to production is not acceptable | LOW | Two states minimum: draft and published. Preview before publish. |
| Mobile-responsive UI | Team explicitly logs from job sites on phones — a desktop-only tool breaks core workflows | MEDIUM | Kanban, image upload, note logging, transaction entry must all work on mobile |
| Search / filter engagements | With any volume of projects users cannot scroll a flat list to find what they need | LOW | Filter by stage, search by client name or project name |

---

### Differentiators (Competitive Advantage)

Features that set this tool apart from generic CRMs or general-purpose tools. Not required to be minimally viable, but valuable and aligned with the core purpose.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Stage-aware image organization | Photos tagged and sorted by when they were taken relative to project stage — not just calendar date | MEDIUM | Combine uploaded-at timestamp with engagement stage at time of upload for automatic context. Generic photo tools don't do this. |
| One-click case study generation from engagement assets | Skip the blank-page problem — pull already-uploaded images and notes into a draft case study scaffold | HIGH | The core value prop: "15 minutes not multi-hours." Pre-populates blocks from existing engagement data. Requires image and note data to already exist. |
| ISR revalidation publishing to cf.design | Case studies become live, SEO-indexed static pages on the public site without manual deployment | MEDIUM | Trigger Next.js ISR revalidation via API on publish. Pages stay static until next publish action. This is only possible because both apps share a Supabase instance. |
| Timeline-sorted image gallery with stage markers | Visual history of a project from first photo to final — makes "before/after" storytelling obvious | MEDIUM | Sort by upload date; overlay stage boundaries on the timeline. Differentiates from a flat photo dump. |
| Business-wide cashflow chart | Not just per-project but aggregate view across all projects — shows which months are healthy and which are tight | MEDIUM | Chart over time: revenue vs costs vs margin. Useful for business health at a glance, not just project management. |
| Bulk image upload with drag-zone | Job site photo dumps are 20-50 images at once from a phone camera roll — one-by-one upload is a non-starter | MEDIUM | Multi-file drag-drop or native file picker multi-select. Progress indicator per file. Supabase Storage handles backend. |
| Block reordering in case study editor | Drag-and-drop block rearrangement during editing — makes iteration fast without a complex WYSIWYG | HIGH | Simpler than a full WYSIWYG but requires drag-and-drop on block level. DnD kit or similar. |
| Live preview pane for case study editor | See approximately how the case study will render before publishing — reduces publish-and-fix cycles | MEDIUM | Side-by-side or toggle preview. Read-only render of the block content using the cf.design component styles. |

---

### Anti-Features (Commonly Requested, Often Problematic)

Features that will be requested or tempting to add but create disproportionate complexity without proportional value for this specific context.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Client-facing portal | "Clients could check project status themselves" | Requires separate auth flow, communication tooling, client-safe data scoping — tripling complexity for 2-4 internal users | Keep clients updated via email or in-person. No portal. |
| Real-time collaboration / live cursors | "What if two people edit the same case study?" | 2-4 users max — collision probability is near zero. Optimistic locking or last-write-wins is sufficient. Live collaboration (Yjs, Liveblocks) adds significant infra complexity. | Last-updated-by indicator and basic conflict detection is enough |
| Full accounting / tax-grade bookkeeping | "Can we generate invoices and do taxes?" | This is not a bookkeeping replacement — it is a visibility layer. QuickBooks integration or import is out of scope for v1 — it's a different product. | Track revenue/costs for management visibility only. Direct to accountant for tax prep. |
| AI auto-tagging of images | "Would save time on tagging" | Adds API costs, non-deterministic results, requires review UI, and adds a dependency on external service. Manual tagging on a taxonomy of 6 categories is fast enough. | Simple tag picker on upload |
| Automated social media publishing | "Would be nice to post to Instagram automatically" | Different APIs, rate limits, platform-specific formatting, account auth — a separate product surface area. Out of scope. | Track "posted to Instagram" as a note in the Publication stage |
| Gantt chart / scheduling | "When will the kitchen be done?" | Pipeline stages already express project state. Gantt adds a date-management system that requires maintenance and rarely stays accurate on job sites. | Stage progression timestamps serve as a timeline |
| Video support | "We take videos on site too" | Storage and bandwidth costs scale quickly. Video transcoding is a separate infrastructure problem. Supabase Storage is not a video CDN. | Note "video shot" in the engagement log; store videos externally if needed |
| Multi-tenant SaaS mode | "Could sell this to other contractors" | Fundamentally changes the data model, auth model, billing, onboarding, and isolation requirements. This is a bespoke internal tool. | Validate the tool works for CF Design first |
| Email integration / two-way sync | "Sync emails with clients into the CRM" | Email parsing and OAuth to Gmail/Outlook is significant complexity. Most engagement communication for a carpentry company happens in person or via phone. | Log calls/meetings as notes manually |
| Automated reminders / follow-ups | "Remind me to follow up with this lead" | Adds notification infrastructure (email/push). For 2-4 users, a simple "last activity date" indicator on the Kanban card is sufficient. | Show stale engagement indicator (no activity in N days) |
| OAuth / SSO login | "Would be cleaner" | Email/password via Supabase Auth covers the 2-4 user invite-based use case entirely. SSO is enterprise-tier complexity for a 4-person team. | Invite-based email/password auth |

---

## Feature Dependencies

```
[Authentication & Roles]
    └──required by──> [All Features] (nothing works without login)

[Engagement Record]
    └──required by──> [Image Management] (images belong to an engagement)
    └──required by──> [Transaction Log] (transactions belong to an engagement)
    └──required by──> [Case Study Builder] (case studies derive from an engagement)
    └──required by──> [Stage Progression] (stages belong to an engagement)

[Image Upload]
    └──required by──> [Image Gallery]
    └──required by──> [Case Study Image Blocks] (must have images to embed in a case study)

[Transaction Log]
    └──required by──> [Per-Project Financial Summary]
    └──required by──> [Business-Wide Cashflow Chart]

[Case Study Draft Editor]
    └──required by──> [Live Preview]
    └──required by──> [Draft/Publish State]
    └──required by──> [ISR Publishing to cf.design]

[Draft/Publish State]
    └──required by──> [ISR Publishing to cf.design]

[Case Study Image Blocks] ──enhances──> [One-Click Case Study Generation]
[Transaction Log] ──enhances──> [Per-Project Financial Summary]
[Image Tagging] ──enhances──> [Timeline-Sorted Gallery] (tags provide context for timeline markers)
[Stage-Aware Image Organization] ──enhances──> [One-Click Case Study Generation] (scaffolded by stage context)
```

### Dependency Notes

- **Authentication required by everything:** Build auth before any other feature. No auth = no safe deployment.
- **Engagement Record is the central entity:** Images, transactions, notes, and case studies all hang off an engagement. The data model must be designed first.
- **Image Upload before Image Gallery:** Gallery is just a filtered view of uploaded images — can't build it without upload working.
- **Transaction Log before Financial Summary:** Summary is an aggregation of transaction records — no records, no charts.
- **Case Study Editor before Publishing:** Publishing sends what the editor produced — editor must exist first.
- **Draft/Publish State before ISR trigger:** The ISR revalidation only makes sense once there's a "publish" action to trigger it.

---

## MVP Definition

### Launch With (v1)

Minimum set to replace the existing scattered workflow and validate the platform.

- [ ] Authentication — invite-based email/password login, admin vs team member roles. Without this, nothing can be deployed.
- [ ] Engagement list + Kanban board — the primary interface. Must support creating, viewing, and moving engagements through 6 stages.
- [ ] Engagement detail view — client info, notes/activity log, stage history, linked assets summary.
- [ ] Image upload + gallery — single and bulk upload, tag picker (6 categories), gallery view with tag filter. Mobile-functional.
- [ ] Transaction log — add revenue/cost entries per engagement, categorized, date-stamped.
- [ ] Per-project financial summary — total revenue vs total costs, running margin per engagement.
- [ ] Case study block editor — title, body text, image, quote, container blocks. Drag-to-reorder blocks.
- [ ] Draft/publish workflow — save as draft, preview, publish action that writes to Supabase and triggers ISR revalidation on cf.design.
- [ ] Mobile-responsive layout — Kanban, image upload, note entry, transaction entry all usable on phone.

### Add After Validation (v1.x)

Add these once core workflows are validated by actual use.

- [ ] Business-wide cashflow chart — aggregate revenue/costs across all engagements over time. Add when per-project tracking is consistently being used.
- [ ] Timeline-sorted gallery with stage markers — visual project history. Add when teams confirm they want this view over the flat gallery.
- [ ] One-click case study scaffold from engagement — pre-populate editor with images and notes from the engagement. Add after editor and image management are both mature.
- [ ] Live preview pane in editor — side-by-side preview. Can ship with tab-toggle preview in v1; side-by-side is v1.x improvement.
- [ ] Search and filter on engagement list — add when the pipeline exceeds ~20 engagements.

### Future Consideration (v2+)

Defer until product-market fit with CF Design's actual workflows is established.

- [ ] Analytics / reporting — win rate by stage, average project duration, revenue trends. Valuable but requires data history to be meaningful.
- [ ] Rich text notes (full editor) — flat text notes are sufficient for v1. Only add rich text if users hit friction with plain text.
- [ ] Image AI tagging assist — would save time at scale, but manual tag picker on a 6-category taxonomy is fast enough for 200 images.
- [ ] Template-based case study scaffolds — predefined layouts for kitchens, bathrooms, built-ins. Useful after seeing which case study structures work well.
- [ ] Export to PDF — useful for client-facing proposals or retrospectives. Complex enough to defer.

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Authentication & roles | HIGH | MEDIUM | P1 |
| Kanban board (pipeline) | HIGH | MEDIUM | P1 |
| Engagement detail view | HIGH | MEDIUM | P1 |
| Image upload + gallery | HIGH | MEDIUM | P1 |
| Image tagging | HIGH | LOW | P1 |
| Transaction log | HIGH | LOW | P1 |
| Per-project financial summary | HIGH | LOW | P1 |
| Case study block editor | HIGH | HIGH | P1 |
| Draft/publish with ISR trigger | HIGH | MEDIUM | P1 |
| Mobile-responsive layout | HIGH | MEDIUM | P1 |
| Notes / activity log | MEDIUM | LOW | P1 |
| Stage progression history | MEDIUM | LOW | P1 |
| Bulk image upload | HIGH | MEDIUM | P1 |
| Search/filter engagements | MEDIUM | LOW | P2 |
| Business-wide cashflow chart | MEDIUM | MEDIUM | P2 |
| Timeline-sorted gallery | MEDIUM | MEDIUM | P2 |
| Live preview pane | MEDIUM | MEDIUM | P2 |
| One-click case study scaffold | HIGH | HIGH | P2 |
| Block reordering (drag-drop) | MEDIUM | HIGH | P2 |
| Analytics / reporting | LOW | HIGH | P3 |
| Rich text notes | LOW | MEDIUM | P3 |
| PDF export | LOW | HIGH | P3 |
| Template case study layouts | LOW | MEDIUM | P3 |

**Priority key:**
- P1: Must have for launch (v1)
- P2: Should have, add after core is validated (v1.x)
- P3: Nice to have, future consideration (v2+)

---

## Competitor Feature Analysis

This is a bespoke internal tool, not a product competing in a market. Relevant comparisons are against tools CF Design currently uses or might use instead.

| Feature | Notion / Linear (generic) | Buildertrend / JobNimbus (construction CRM) | app.cf.design approach |
|---------|--------------------------|---------------------------------------------|------------------------|
| Pipeline / Kanban | Generic — works but not domain-aware | Domain-specific to construction, complex | Custom 6-stage pipeline matching CF Design's actual workflow |
| Image management | Basic file attachments, no tagging | Photo logs with limited tagging | Stage-aware tagging, bulk upload, 200+ image optimized gallery |
| Financial tracking | Spreadsheet-like, manual | Job costing + invoicing (overkill) | Lightweight P&L — revenue vs costs per project, aggregate cashflow |
| Case study publishing | Manual export to website | Not applicable | Direct publish → cf.design via Supabase + ISR (integrated) |
| Mobile experience | Decent on Notion, limited on Linear | Mobile apps exist but complex | First-class mobile — job site logging is a primary use case |
| Internal tool fit | Generic, lots of noise | Too heavy for carpentry portfolio company | Purpose-built — every feature maps to actual CF Design workflow |

---

## Sources

- [CRM Dashboards in 2026 — Breakcold](https://www.breakcold.com/blog/crm-dashboard) — MEDIUM confidence (multiple CRM platforms corroborate core Kanban/pipeline features)
- [CRM dashboards in 2026: the essential KPIs — Monday.com](https://monday.com/blog/crm-and-sales/crm-dashboards/) — MEDIUM confidence
- [Pipeline CRM Kanban view](https://pipelinecrm.com/features/kanban/) — MEDIUM confidence (corroborates stage-collapse, visual pipeline patterns)
- [Pipedrive pipeline management](https://www.pipedrive.com/en/features/pipeline-management) — MEDIUM confidence
- [Best Construction CRM Software 2026 — SPOTIO](https://spotio.com/blog/construction-crm-software/) — MEDIUM confidence (mobile photo logging, field update patterns)
- [Strapi Draft and Publish](https://strapi.io/blog/headless-cms-visual-editor-features) — MEDIUM confidence (draft/publish workflow patterns)
- [Storyblok visual editing](https://www.storyblok.com/) — MEDIUM confidence (block-based content patterns)
- [Image organizing tools 2026 — Cloudinary](https://cloudinary.com/guides/image-effects/image-organizer) — MEDIUM confidence (bulk upload, tagging, gallery patterns)
- [Financial dashboard examples — Coupler.io](https://blog.coupler.io/financial-dashboards/) — MEDIUM confidence (P&L, cashflow chart patterns)
- [Creative agency project management 2026 — Monday.com](https://monday.com/blog/project-management/creative-agency-project-management-software/) — LOW confidence (agency tool, not construction-specific)
- [How to Write Agency Case Studies — AgencyPro](https://agencypro.app/blog/agency-case-study-guide) — LOW confidence (content patterns only)

---

*Feature research for: Internal Admin Dashboard / CRM with Case Study Publishing (app.cf.design)*
*Researched: 2026-03-04*
