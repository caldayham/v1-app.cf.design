# Project Research Summary

**Project:** CF Design Admin — app.cf.design
**Domain:** Internal admin dashboard / CRM with image management, financial tracking, and block-based case study publishing
**Researched:** 2026-03-04
**Confidence:** HIGH (stack and architecture from official docs; features MEDIUM on niche comparisons; pitfalls HIGH from official GitHub issues and docs)

## Executive Summary

app.cf.design is a purpose-built internal tool for a small carpentry design firm (2-4 users). The product replaces scattered workflows across iMessage, spreadsheets, and ad-hoc file storage with a unified system that tracks project engagements through a 6-stage pipeline, manages job site photos, provides project-level P&L visibility, and enables case study creation and direct publishing to the cf.design public website. This is not a SaaS product or a configurable CRM — it is a bespoke internal tool where every feature maps to a specific CF Design workflow.

The recommended approach is Next.js 15 App Router + Supabase + shadcn/ui. This stack covers every requirement from a single platform: Supabase handles auth, database, file storage, and realtime; Server Components and Server Actions eliminate the need for a separate API layer; ISR revalidation handles publishing to the public site without a full rebuild. The entire system is designed around the App Router's server-first data fetching model, with client state limited to ephemeral UI interactions. BlockNote provides the block editor with minimal custom implementation overhead.

The primary risks are concentrated in three areas: auth security (must use `getUser()` not `getSession()` on the server, and never rely on middleware alone), image upload architecture (images must bypass the Next.js server entirely and upload client-direct to Supabase Storage), and data model correctness at the start (RLS policies, NUMERIC financial columns, block content versioning, and an `images` Postgres table are all decisions that are zero-cost to make correctly on day one and very expensive to retrofit). All critical pitfalls are well-understood and preventable with upfront discipline.

---

## Key Findings

### Recommended Stack

The stack is built around Next.js 15 (App Router) and Supabase as a single-platform backend. Tailwind CSS v4 and shadcn/ui provide the design system. The combination is production-validated for exactly this type of internal dashboard and has excellent community documentation. No alternative frameworks were seriously competitive for this owner's expertise profile and project constraints. See [STACK.md](.planning/research/STACK.md) for full version matrix, installation commands, and per-pattern guidance.

One notable dependency concern: `@blocknote/react` 0.47.x ships its own Mantine dependency that may conflict with React 19 peer deps. Plan for `--legacy-peer-deps` on install and verify behavior before committing to BlockNote as the block editor.

**Core technologies:**
- **Next.js 15 + React 19**: App framework — Server Components for data fetching, Server Actions for mutations, Route Handlers for external integrations (ISR trigger, presign URLs)
- **Supabase**: Single backend platform — PostgreSQL for all data, Auth with `@supabase/ssr`, Storage for images, Realtime for pipeline updates
- **shadcn/ui + Tailwind CSS v4**: Component library and styling — unstyled Radix UI primitives + full ownership of component code
- **@blocknote/react**: Block-based case study editor — Notion-style block UX on ProseMirror/Tiptap; supports custom blocks and image upload hooks
- **@dnd-kit/core + @dnd-kit/sortable**: Drag-and-drop — Kanban stage transitions and block reordering; the maintained successor to the unmaintained react-beautiful-dnd
- **@tanstack/react-table**: Data tables for engagement list, transaction log, image metadata views
- **react-hook-form + zod**: Form state + schema validation shared between client and server
- **recharts**: Financial charts — P&L bar charts, cashflow line charts

**What NOT to use:**
- `@supabase/auth-helpers-nextjs` — deprecated, replaced by `@supabase/ssr`
- `react-beautiful-dnd` — unmaintained since 2022
- `redux-toolkit` — overkill for 2-4 users; zustand for minimal UI state only
- `prisma` — unnecessary ORM layer when Supabase generated types + client already provide type safety

### Expected Features

The Engagement record is the central entity. Every other feature (images, transactions, case studies, stage history) is a child of an engagement. This dependency chain determines build order. See [FEATURES.md](.planning/research/FEATURES.md) for full prioritization matrix and competitor comparison.

**Must have for v1 (table stakes):**
- Authentication with invite-based email/password, admin vs team member roles
- Kanban pipeline board with drag-and-drop across 6 stages (Interest → Consultation → Design → Build → Publication → Integration)
- Engagement detail view — client info, notes/activity log, stage history, linked asset summary
- Image upload (single + bulk) with 6-category tag picker; gallery view with tag filter — mobile-functional
- Transaction log per engagement — revenue/cost entries, date-stamped, categorized
- Per-project financial summary — total revenue vs total costs, margin
- Block-based case study editor — title, body, image, quote, container blocks with drag-to-reorder
- Draft/publish workflow with ISR revalidation trigger to cf.design public site
- Mobile-responsive layout for all primary workflows

**Should have after validation (v1.x differentiators):**
- Business-wide cashflow chart across all engagements over time
- Timeline-sorted image gallery with stage boundary markers
- One-click case study scaffold from existing engagement images and notes
- Live preview pane in block editor
- Search and filter on engagement list (add when pipeline exceeds ~20 engagements)

**Defer to v2+:**
- Analytics and reporting (win rates, average project duration) — requires data history
- Rich text notes (flat text is sufficient for v1)
- AI image tagging, PDF export, template case study layouts

**Anti-features to explicitly decline:**
- Client-facing portal — triples complexity for 2-4 internal users
- Real-time collaboration / live cursors — 2-4 users, collision probability near zero
- Full accounting / bookkeeping — this is a visibility layer only
- Multi-tenant SaaS mode — validates the bespoke tool first

### Architecture Approach

The architecture follows a server-first pattern: Server Components fetch data at render time (no client-side fetching, no useEffect for data), Server Actions handle all mutations with zod validation, and client components handle only interactive UI state (drag state, modal open/close, form inputs, block editor content). The Supabase client has two forms — `createServerClient` (Server Components/Actions, uses `@supabase/ssr`) and `createBrowserClient` (Client Components). These must never be mixed. Auth enforcement uses a two-layer approach: middleware refreshes tokens only (never enforces), and the dashboard layout Server Component calls `supabase.auth.getClaims()` for actual verification. See [ARCHITECTURE.md](.planning/research/ARCHITECTURE.md) for full system diagram, folder structure, data flow diagrams, and code examples.

**Major components and build order:**
1. **Auth + Supabase Setup** — `@supabase/ssr` middleware, `getClaims()` layout guard, invite-based auth
2. **Database Schema + RLS Policies** — all tables with RLS and policies created before any feature; `supabase gen types` configured
3. **Core Layout + Navigation Shell** — route groups `(auth)/` and `(dashboard)/`, sidebar, top nav
4. **Engagement CRUD + Pipeline Kanban** — root entity; everything else depends on this; optimistic updates required
5. **Image Management** — presign Route Handler, client-direct upload, `images` Postgres table as source of truth
6. **Financial Tracking** — transaction log, per-project P&L (aggregated in SQL, not JavaScript), `NUMERIC(12,2)` columns
7. **Case Study Builder** — block editor with versioned JSONB schema `{ version: 1, blocks: [...] }`, image block browsing
8. **Publishing Flow** — draft/publish state, ISR revalidation endpoint with secret token, cf.design integration
9. **Polish** — mobile UX hardening, bulk image operations, settings page, search/filter

**Key patterns:**
- Direct-to-Storage uploads: presign Route Handler issues Supabase Storage signed URLs; browser uploads binary directly; Server Action records metadata
- JSONB blocks: case study content stored as `{ version: 1, blocks: Block[] }` in a single `content jsonb` column
- ISR revalidation: publish Server Action POSTs to cf.design `/api/revalidate` with shared secret; cf.design calls `revalidatePath()`
- Financial aggregation: all P&L and cashflow computed in SQL; never in JavaScript with float arithmetic

### Critical Pitfalls

Full details, warning signs, and recovery costs in [PITFALLS.md](.planning/research/PITFALLS.md).

1. **RLS enabled without policies — silent data starvation**: Tables with RLS but no policies return empty arrays with no errors. The app appears broken. Fix: write RLS policies in the same migration as the table creation, test with the Supabase client SDK (not the SQL editor which bypasses RLS). Address in the Foundation phase.

2. **`getSession()` on the server — security hole**: `getSession()` reads from cookies without revalidation — cookies can be spoofed. Always use `getUser()` (or `getClaims()`) in Server Components and Server Actions. This is an authenticated-user bypass, not a minor bug. Address in the Auth phase before any other feature work.

3. **Image uploads through Server Actions — hard 1MB limit**: Next.js Server Actions have a 1MB body limit that cannot be reliably increased on Vercel. Modern phone photos are 3-10MB. Use presign URL pattern (client-direct-to-Storage) from day one — retrofitting is painful. Address in the Image Management phase.

4. **Float columns for money — drift that compounds**: `FLOAT8` in Postgres + JavaScript arithmetic = visible rounding errors in P&L totals. Use `NUMERIC(12,2)` in every financial schema column. Compute aggregations in SQL. Address in the Financial Tracking phase — column type changes require migrations that touch every row.

5. **Block content without a version field**: JSONB block content stored as a raw array cannot be migrated when the schema changes. Store as `{ version: 1, blocks: [...] }` from the first save. The version field is free on day one and priceless during the first schema evolution. Address in the Case Study Builder phase.

6. **Kanban drag without optimistic updates — dead UX on mobile**: Server round-trips before UI update create 2-4 second lag on mobile connections. Users drag twice, creating double-moves. Use `useOptimistic` (built into React 19) for stage transitions. Address during the Pipeline phase — baking this in is far easier than retrofitting.

---

## Implications for Roadmap

The feature dependency graph and architecture build order from both ARCHITECTURE.md and FEATURES.md converge on the same phase sequence. The phase boundaries are not arbitrary — each phase unblocks the next.

### Phase 1: Foundation — Auth, Schema, and Shell

**Rationale:** Nothing else can be built or safely deployed without authentication and a correct database schema. RLS policies must exist before any data is written or read. The layout shell is a prerequisite for every dashboard page.

**Delivers:** Secure, deployable application skeleton — login, invite flow, role enforcement, all database tables with correct types and RLS, dashboard shell with navigation.

**Addresses:** Authentication & roles, invite-based signup (FEATURES.md table stakes).

**Avoids:** `getSession()` security hole (establish `getClaims()` as the project standard), RLS-without-policies data starvation (write policies in every migration), CVE-2025-29927 middleware bypass pattern.

**Research flag:** Standard — Supabase Auth + Next.js App Router pattern is extremely well-documented. No additional research needed.

---

### Phase 2: CRM Pipeline — Engagement Core

**Rationale:** Engagement is the root entity. Images, transactions, and case studies all require an engagement to exist. The Kanban board is the primary user interface — it is the first thing users see and the most-used daily workflow.

**Delivers:** Kanban board with 6-stage drag-and-drop, engagement create/edit/view, client information, notes/activity log, stage history, search and filter.

**Addresses:** Kanban pipeline (P1), engagement detail view (P1), notes/activity log (P1), stage progression history (P1), search/filter (P2 — can stub).

**Avoids:** Kanban without optimistic updates (use `useOptimistic` from the start), Realtime subscription leaks (cleanup `removeChannel()` in every `useEffect`).

**Research flag:** Standard — dnd-kit Kanban patterns are well-documented. `useOptimistic` is in React 19 official docs.

---

### Phase 3: Image Management

**Rationale:** Job site photo logging is a primary daily workflow (team logs from phones). Image management must be mobile-functional and handle bulk uploads. Case study builder depends on uploaded images existing in the system, so this phase must come before the builder.

**Delivers:** Presign Route Handler, client-direct bulk image upload with per-file progress, image tagging (6 categories), gallery view with tag filter, `images` Postgres table as source of truth, mobile-responsive upload flow, virtualized gallery rendering for 200+ images.

**Addresses:** Image upload + gallery (P1), image tagging (P1), bulk upload (P1), mobile-responsive layout (P1).

**Avoids:** Uploads through Server Actions (use presign pattern), `storage.list()` as source of truth (use `images` Postgres table), gallery rendering all images at once without virtualization, private Storage bucket without signed URL access.

**Research flag:** Standard — Supabase Storage presign pattern is documented. Virtualization with `@tanstack/react-virtual` is well-documented.

---

### Phase 4: Financial Tracking

**Rationale:** No dependency on images. Can be built in parallel with Phase 3 if resources allow, or immediately after. Financial data (P&L, cashflow) is a core stated need — without it the tool is just a Kanban board. Must be built before the case study builder because financial summary is a component of the engagement detail that feeds case study context.

**Delivers:** Transaction log per engagement (revenue/cost, date, description, category), per-project P&L summary (SQL aggregation), `NUMERIC(12,2)` schema, currency formatting via `Intl.NumberFormat`.

**Addresses:** Transaction log (P1), per-project financial summary (P1).

**Avoids:** Float columns for money (use `NUMERIC(12,2)` in schema), JavaScript float arithmetic for totals (aggregate in SQL), storing computed aggregates (derive from transactions table).

**Research flag:** Standard — SQL aggregation patterns and Postgres NUMERIC type are well-documented.

---

### Phase 5: Case Study Builder

**Rationale:** Depends on engagements (Phase 2) and images (Phase 3) — block editor needs to browse and select from uploaded images. This is the highest-complexity feature (HIGH implementation cost) and should be built after the foundation is stable. The block editor's image block references `storage_key` from the `images` table.

**Delivers:** BlockNote-based block editor (title, body, image, quote, container blocks), drag-to-reorder blocks, versioned JSONB content storage `{ version: 1, blocks: [...] }`, draft save with autosave (every 30s), unsaved changes warning on navigation.

**Addresses:** Case study block editor (P1), block reordering (P2), draft state (P1).

**Avoids:** Block content stored without version field (add version wrapper from the first save), block editor rendered as Server Component (it must be a Client Component), BlockNote/Mantine peer dep conflicts with React 19 (test on install).

**Research flag:** Needs research — BlockNote 0.47.x + React 19 peer dep compatibility should be verified during phase planning. Custom block types (container/columns) may need implementation examples.

---

### Phase 6: Publishing Flow and ISR Integration

**Rationale:** Publishing is the final step — it requires the case study builder (Phase 5) to be complete, the draft/publish state to exist, and cf.design's public site to have the revalidation endpoint deployed and accepting the shared secret. This phase touches two codebases.

**Delivers:** Draft/published status transition, publish action that writes `published_at` and triggers ISR revalidation on cf.design, authenticated revalidation Route Handler on cf.design (shared secret), preview pane in the editor (renders block content with cf.design component styles).

**Addresses:** Draft/publish workflow (P1), ISR revalidation publishing (P1), live preview pane (P2).

**Avoids:** Unauthenticated revalidation endpoint (build secret check first, never deploy without it), publishing before the case study builder is functional.

**Research flag:** Standard — ISR revalidation with `revalidatePath()` is in Next.js official docs. The shared secret pattern is documented.

---

### Phase 7: Polish and v1.x Features

**Rationale:** Core workflows are validated by actual use. Add differentiating features that require the core system to be mature.

**Delivers:** Business-wide cashflow chart (aggregate across all engagements), timeline-sorted image gallery with stage markers, one-click case study scaffold from engagement data, mobile UX hardening, settings page (user management, invite management), bulk image operations.

**Addresses:** Business-wide cashflow (P2), timeline gallery (P2), case study scaffold (P2), settings (table stakes).

**Research flag:** Standard for charts (recharts patterns are well-documented). One-click scaffold may need design decisions on pre-population logic — worth a brief planning discussion.

---

### Phase Ordering Rationale

- **Auth before everything**: No safe deployment without it. RLS misconfigurations discovered later are expensive to fix and may require a security audit.
- **Schema before features**: Column type mistakes (FLOAT vs NUMERIC) and missing RLS policies are database migrations — they touch every existing row. Getting these right upfront costs nothing; fixing them later costs hours.
- **Engagement before images/financials/case studies**: Hard dependency — all three require a valid `engagement_id` FK.
- **Images before case study builder**: The block editor's image block type requires browsing from the `images` table.
- **Builder before publishing**: Publishing sends what the editor produced.
- **Financials parallel to images**: No dependency between them. If building solo, sequence financially tracking after images. If there are two developers, run in parallel.

---

### Research Flags

**Needs phase-level research:**
- **Phase 5 (Case Study Builder):** BlockNote 0.47.x compatibility with React 19 / Next.js 15 — verify peer deps and test custom block types before committing to implementation approach. Mantine version conflict is a known risk.

**Standard patterns (skip research-phase):**
- **Phase 1 (Foundation):** Supabase + Next.js App Router auth is exhaustively documented in official Supabase docs.
- **Phase 2 (CRM Pipeline):** dnd-kit Kanban + `useOptimistic` — both have extensive official documentation and community examples.
- **Phase 3 (Image Management):** Supabase Storage presign pattern is in official docs; react-virtual is well-documented.
- **Phase 4 (Financial Tracking):** SQL aggregation and Postgres types are foundational knowledge; no research needed.
- **Phase 6 (Publishing):** Next.js ISR `revalidatePath()` is in official docs with examples.
- **Phase 7 (Polish):** recharts and existing component patterns — standard.

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Version numbers verified against npm registry live on 2026-03-04; patterns verified against official Next.js and Supabase docs; one open risk is BlockNote/Mantine + React 19 peer deps |
| Features | MEDIUM | Table stakes features well-corroborated across CRM comparisons; construction/carpentry niche has fewer direct comparisons; feature priorities are defensible but unvalidated by actual CF Design user research |
| Architecture | HIGH | Next.js App Router + Supabase patterns are official-doc-backed; auth security patterns verified against CVE-2025-29927; ISR pattern verified against Next.js official guides |
| Pitfalls | HIGH | Core pitfalls (RLS, getSession, upload limits, float money) verified against official GitHub issues and Supabase/Next.js official documentation; recovery costs validated by multiple production case reports |

**Overall confidence:** HIGH

### Gaps to Address

- **BlockNote peer dep compatibility**: Must be verified during Phase 5 planning. If BlockNote + React 19 produces unresolvable conflicts, the fallback is bare Tiptap (significantly more implementation work) or Lexical. Resolve on first install in that phase.
- **CF Design ISR endpoint readiness**: Phase 6 requires cf.design's public site to expose and deploy a `/api/revalidate` Route Handler. This is a cross-codebase dependency. Coordinate before starting Phase 6.
- **Mobile UX validation for Kanban**: The drag-and-drop Kanban on mobile (touch events) requires real device testing with dnd-kit's pointer sensor configuration. Plan for mobile testing sessions during Phase 2.
- **Feature priorities vs actual CF Design workflow**: The v1 feature set is derived from domain research, not direct user interviews. First production deployment should be followed by a structured feedback session to validate what belongs in v1.x vs v2+.

---

## Sources

### Primary (HIGH confidence)
- `https://supabase.com/docs/guides/auth/server-side/nextjs` — `@supabase/ssr`, `getUser()` vs `getSession()`, middleware token refresh pattern
- `https://supabase.com/docs/guides/storage` — TUS resumable uploads, presigned URL upload, Smart CDN, `list()` performance at scale
- `https://nextjs.org/docs/app/guides/incremental-static-regeneration` — `revalidatePath()`, `revalidateTag()`, on-demand ISR
- `https://nextjs.org/docs/app/getting-started/updating-data` — Server Actions vs Route Handlers
- `https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions` — Server Action body size limit
- `https://www.blocknotejs.org/docs` — BlockNote custom blocks, uploadFile hook, block schema
- `https://dndkit.com/` — dnd-kit as replacement for react-beautiful-dnd
- `https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv` — RLS performance, policy optimization
- `https://github.com/supabase/storage/issues/686` — Storage `list()` pagination bug at scale
- `https://github.com/supabase/supabase-js/issues/1204` — Realtime subscription memory leak
- npm registry (live 2026-03-04) — all version numbers

### Secondary (MEDIUM confidence)
- `https://makerkit.dev/docs/next-supabase/architecture` — layered onion architecture pattern for Next.js + Supabase
- `https://www.breakcold.com/blog/crm-dashboard` — CRM dashboard feature patterns
- `https://spotio.com/blog/construction-crm-software/` — construction CRM mobile photo logging patterns
- `https://blog.coupler.io/financial-dashboards/` — P&L and cashflow chart patterns
- `https://projectdiscovery.io/blog/nextjs-middleware-authorization-bypass` — CVE-2025-29927 middleware bypass
- WebSearch: dnd-kit Kanban 2025, Supabase Realtime Next.js App Router 2025, block-based React editors 2025

### Tertiary (LOW confidence)
- `https://agencypro.app/blog/agency-case-study-guide` — case study content patterns (agency-focused, not construction-specific)
- `https://monday.com/blog/project-management/creative-agency-project-management-software/` — agency PM feature patterns

---

*Research completed: 2026-03-04*
*Ready for roadmap: yes*
