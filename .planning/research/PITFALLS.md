# Pitfalls Research

**Domain:** Internal admin dashboard / CRM with image management, financial tracking, and block-based content publishing
**Researched:** 2026-03-04
**Confidence:** HIGH (core Supabase/Next.js pitfalls verified against official docs and GitHub issues; domain-specific patterns verified across multiple sources)

---

## Critical Pitfalls

### Pitfall 1: RLS Enabled But No Policies — Silent Data Starvation

**What goes wrong:**
RLS is enabled on a table but no policies are created. Every query returns an empty array with no error. The application appears broken in a confusing way — no 401, no 403, just empty data — because empty results are valid in SQL. This affects all tables: engagements, images, transactions, case studies.

**Why it happens:**
Developers correctly enable RLS (which blocks everything by default) but forget that enabling RLS without policies creates an implicit DENY ALL. Supabase's dashboard warns about missing RLS but the SQL editor bypasses it entirely, so local testing with the SQL editor passes while the real app fails.

**How to avoid:**
Enable RLS and write policies in the same migration, never separately. Policy checklist per table: SELECT (read), INSERT (create), UPDATE (modify), DELETE (remove). Test policies using the Supabase client SDK (not the SQL editor, which bypasses RLS). Use `EXPLAIN ANALYZE` with JWT claims set to verify policy logic.

**Warning signs:**
- Queries return `[]` with no errors
- App works in Supabase SQL editor but not in the browser
- After login, all dashboard data is blank

**Phase to address:**
Foundation / Authentication phase — establish RLS conventions before building any feature tables. Each subsequent phase should include RLS policy creation as part of the table migration, not as a follow-up.

---

### Pitfall 2: Using `getSession()` Instead of `getUser()` in Server Components

**What goes wrong:**
`supabase.auth.getSession()` in Server Components reads the session from cookies without revalidating with Supabase Auth servers. Cookies can be spoofed. An attacker can craft a fake session cookie and gain access to protected pages and data. This is a security hole in every protected route that uses `getSession()` for authorization.

**Why it happens:**
`getSession()` is the intuitive API — "get my session." The distinction between client-side session reading and server-side revalidation is not obvious from the method names. The deprecated `@supabase/auth-helpers` package encouraged this pattern, and old tutorials still show it.

**How to avoid:**
Always use `supabase.auth.getUser()` in Server Components and middleware. It sends a request to Supabase Auth to revalidate the token on every call. Use `getSession()` only for the client-side (browser) where you don't need server validation.

**Warning signs:**
- Any Server Component or Server Action calling `getSession()` for auth gating
- Using `@supabase/auth-helpers` (deprecated) instead of `@supabase/ssr`
- Middleware not calling `supabase.auth.getUser()` to refresh tokens

**Phase to address:**
Authentication phase — establish the correct `getUser()` pattern in the auth middleware and protected layout before any feature work begins. Document it as the project standard.

---

### Pitfall 3: Uploading Images Through Next.js Server Actions (1MB Body Limit)

**What goes wrong:**
Routing image uploads through Server Actions hits Next.js's default 1MB request body limit. At a job site, photos from modern phones are 3–10MB each. The upload silently fails or throws a hard error with no useful feedback to the user. Bulk upload of 10+ photos completely breaks.

**Why it happens:**
Server Actions look like the natural place for form submissions including file uploads. The 1MB limit is not obvious from Next.js documentation, and increasing it via `serverActions.bodySizeLimit` in `next.config.js` has documented inconsistencies in production on Vercel (confirmed in multiple GitHub discussions).

**How to avoid:**
Never route image uploads through Server Actions. Use Supabase Storage's client-side upload directly from the browser: generate a signed upload URL server-side (or use a Route Handler), then upload directly from the client to Supabase Storage. This bypasses Next.js entirely for the binary payload. The signed URL approach keeps bucket policies enforced without exposing service keys.

**Warning signs:**
- Any image upload code going through `use server` functions
- `FormData` with file fields passed to Server Actions
- "Body exceeded 1MB limit" errors in production but not local dev

**Phase to address:**
Image Management phase — design the upload architecture as client-to-Supabase-Storage from day one. Do not retrofit this after building around Server Actions.

---

### Pitfall 4: Supabase Storage `list()` Degrades With 200+ Images Per Project

**What goes wrong:**
`supabase.storage.from('bucket').list(folder)` works well for small collections but degrades significantly when a project has 100–200+ images. The endpoint computes both folders and objects in a single query. At scale, listing images for a project becomes slow and the default 1,000-row cap can truncate results silently.

**Why it happens:**
The `list()` method is designed for general-purpose file browsing (like the Supabase dashboard Storage viewer), not for high-density project image galleries. Developers use it because it's the obvious SDK method.

**How to avoid:**
Store image metadata in a Postgres table (project_id, storage_path, tag, created_at, sort_order) rather than relying on Storage `list()` for enumeration. Query the Postgres table for image listings; use the storage path to construct URLs. This gives full SQL power (filtering by tag, sorting by date, pagination) and avoids the Storage `list()` performance cliff. Use Storage only for binary blob retrieval, not as a queryable directory.

**Warning signs:**
- Image gallery slows noticeably when a project has 100+ photos
- No Postgres table tracking image metadata — relying entirely on Storage `list()`
- No pagination on image queries

**Phase to address:**
Image Management phase — schema design must include an `images` table with metadata. Do not store image organization state in Storage folder structure alone.

---

### Pitfall 5: Block Editor Content Stored Without Schema Version — Impossible to Migrate Later

**What goes wrong:**
Block editor content (the JSONB array of blocks) is saved to Postgres without a version field. When the block schema changes (new block type added, field renamed, container block redesigned), existing content becomes incompatible with the renderer. Every published case study silently breaks or requires manual editing. With no version field, there's no way to write targeted migrations.

**Why it happens:**
Block schemas feel stable during initial development. Version fields seem like over-engineering for a small app. The problem only surfaces after launch when the first schema change is needed.

**How to avoid:**
Store blocks as `{ version: 1, blocks: [...] }` from day one. The version key costs nothing and enables migration functions later. When the renderer receives content, check the version field and run any needed migrations before rendering. Write a migration utility function even if it's a no-op for v1.

**Warning signs:**
- Block content stored as a raw array without a version wrapper
- Block schema changes require manual database updates to existing rows
- No migration utility exists for block content

**Phase to address:**
Case Study Builder phase — version the schema in the initial data model. This is a zero-cost decision at the start and a high-cost fix later.

---

### Pitfall 6: Floating-Point Arithmetic for Financial Calculations

**What goes wrong:**
Revenue and cost figures are stored or calculated as JavaScript floats. `0.1 + 0.2 === 0.30000000000000004`. P&L totals, margin percentages, and cash flow charts show rounding artifacts. At low dollar amounts this is cosmetic; over many transactions the drift becomes real.

**Why it happens:**
JavaScript's default `number` type uses IEEE 754 floating-point. Developers store dollar amounts as `DECIMAL` or `FLOAT` in Postgres and retrieve them as JS numbers, then do arithmetic in the browser or Node.js without considering precision.

**How to avoid:**
Store monetary values in Postgres as `NUMERIC(12, 2)` (not `FLOAT` or `REAL`). Perform all financial aggregations (P&L totals, margins) in SQL using Postgres arithmetic, not JavaScript. When displaying values in the UI, format with `Intl.NumberFormat` after the aggregation. If client-side calculation is required, use integer cents (multiply by 100, operate, divide by 100 for display) or the `decimal.js` library.

**Warning signs:**
- Financial columns defined as `FLOAT8` or `REAL` in Postgres
- P&L totals computed by `.reduce()` in JavaScript
- Dollar amounts showing trailing decimals like `$1,249.9999999`

**Phase to address:**
Financial Tracking phase — get the Postgres column types right in the schema migration. Retrofitting from FLOAT to NUMERIC requires a migration that touches every financial row.

---

### Pitfall 7: ISR Revalidation Endpoint Without Authentication — Open Cache Busting

**What goes wrong:**
The Next.js Route Handler that triggers `revalidatePath()` or `revalidateTag()` on the cf.design public site is deployed without a secret token check. Anyone who discovers the endpoint URL can spam it, causing continuous cache invalidation that hammers the static regeneration infrastructure and potentially causes rate limiting or excessive Vercel function invocations.

**Why it happens:**
The revalidation endpoint is internal-feeling, so developers skip auth. The endpoint URL is predictable (`/api/revalidate`). The attack surface is low-stakes but the operational cost is real.

**How to avoid:**
Protect the revalidation endpoint with a shared secret: `REVALIDATE_SECRET` env var, checked on every request via `Authorization: Bearer <secret>` or a query param. Store the secret in both the admin app (Supabase webhook config) and the cf.design public site. Reject requests without the correct secret with 401.

**Warning signs:**
- Revalidation endpoint has no token/secret check
- Endpoint is at a predictable public path with no rate limiting
- Supabase webhook trigger fires without including a secret header

**Phase to address:**
Publishing flow phase — design the revalidation endpoint with the secret check from the first commit. Never deploy it unauthenticated, even briefly.

---

### Pitfall 8: Supabase Realtime Subscriptions Not Cleaned Up in Next.js

**What goes wrong:**
Realtime subscriptions (for pipeline updates, live collaboration) are created in `useEffect` but not unsubscribed when the component unmounts. In Next.js App Router with React Strict Mode (double-mounting in dev), subscriptions multiply. Over a long session, memory grows, WebSocket connections pile up, and the app slows or crashes the browser tab.

**Why it happens:**
Supabase's Realtime API uses a channel-based model that differs from standard WebSocket APIs. The `channel.subscribe()` call is obvious; the cleanup (`supabase.removeChannel(channel)`) is easy to forget. React Strict Mode double-invocation in dev masks the problem because the dev server reconnects quickly.

**How to avoid:**
Every `useEffect` that creates a Supabase Realtime channel must return a cleanup function calling `supabase.removeChannel(channel)`. Test subscription cleanup by navigating away from the subscribing page and checking the Supabase Realtime dashboard for lingering connections. Use a custom hook (`useRealtimeSubscription`) that enforces cleanup as part of its contract.

**Warning signs:**
- Realtime `channel.subscribe()` calls inside `useEffect` without a return cleanup
- Browser tab memory growing over a 30-minute session
- Multiple duplicate events firing for a single database change

**Phase to address:**
Any phase introducing Realtime (pipeline Kanban, engagement detail view) — add cleanup as a required code review check for any Realtime usage.

---

### Pitfall 9: Kanban Drag-and-Drop Without Optimistic Updates Creates Dead UX

**What goes wrong:**
Stage transitions on the pipeline Kanban are implemented with server round-trips before updating the UI. On a mobile connection at a job site, dragging a card to a new stage takes 2–4 seconds with no visual feedback. Users drag again thinking the first drag failed, creating double-moves or conflicting state.

**Why it happens:**
Correctness instinct: don't update the UI until the server confirms the change. This is right for financial data but wrong for spatial UI interactions like drag-and-drop where the user expects instant visual response.

**How to avoid:**
Implement optimistic updates for stage transitions using React's `useOptimistic` hook (built into React 19 / Next.js 15+). Update UI state immediately on drop. Fire the Server Action or API call in the background. On error, rollback with a toast notification. Disable re-dragging the same card while its transition is in-flight (prevents double-move race conditions).

**Warning signs:**
- Kanban cards "snap back" and then re-animate to the drop target after a delay
- No loading state on individual cards during transitions
- Users report needing to drag cards twice

**Phase to address:**
CRM Pipeline phase — bake optimistic updates into the initial Kanban implementation. Retrofitting is significantly harder than designing for it from the start.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Store image metadata in Storage folder structure only, no Postgres table | Less schema complexity | `list()` performance degrades at 100+ images; can't filter/sort by tag | Never — always use a Postgres table |
| Float columns for money in Postgres | Simpler column type | Rounding drift in P&L totals, requires migration to fix | Never — use NUMERIC(12,2) from the start |
| Skip block content versioning | Less boilerplate | All existing content breaks on first schema change | Never — version field is free |
| Upload images through Server Actions | Simpler code path | Hard 1MB limit, breaks on phone photos | Never — use client-direct-to-Storage |
| `getSession()` for server-side auth | Fewer API calls | Session can be spoofed; security hole | Never in Server Components |
| No cleanup on Realtime subscriptions | Less code | Memory leaks on long sessions | Never |
| Revalidation endpoint without secret | Simpler implementation | Cache-busting attack surface | Never — even in dev use a secret |
| Hard-code user roles in RLS policies | Faster initial setup | Can't add team members without code change | MVP only — migrate to roles table in Phase 2 |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Supabase Auth + Next.js App Router | Using `@supabase/auth-helpers` (deprecated) | Use `@supabase/ssr` package, never mix the two |
| Supabase Auth + Server Components | `getSession()` for authorization | `getUser()` which revalidates with Auth server |
| Supabase Storage + Next.js | Uploading via Server Action | Client-side upload with signed URL from Route Handler |
| Supabase Storage + Next.js Image component | Using raw Supabase Storage URLs directly | Configure `next/image` `remotePatterns` for your Supabase project URL |
| Supabase Realtime + React | `channel.subscribe()` without cleanup | Return `() => supabase.removeChannel(channel)` from `useEffect` |
| ISR revalidation + Supabase webhook | Unauthenticated revalidation endpoint | Shared secret validated on every revalidation request |
| Supabase RLS + views | Assuming views inherit table RLS | Set `security_invoker = true` on Postgres 15+ views, or use security definer functions |
| Supabase RLS performance | Bare `auth.uid()` calls in policies | Wrap in `(select auth.uid())` to enable query optimizer caching |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| `storage.list()` for image enumeration | Image grid slow-loads, 200+ images per project | Store image metadata in Postgres `images` table, query by project_id | ~50 objects per folder |
| Rendering all 200 images at once without virtualization | Scrolling stutters on image gallery, memory spike | Use `@tanstack/react-virtual` or windowing for large image grids | ~50+ images rendered simultaneously |
| No `next/image` for Supabase Storage images | Unoptimized full-res images served to mobile | Configure Supabase image transformations + `next/image` loader | First production mobile session |
| JavaScript float arithmetic for P&L | Subtly wrong totals, rounding artifacts | Aggregate in SQL with NUMERIC columns | Every financial calculation |
| Missing indexes on RLS filter columns | Slow queries as data grows | Index `user_id`, `project_id`, `engagement_id` columns used in RLS policies | ~10K rows in any filtered table |
| No pagination on transaction or image queries | Page load time increases linearly with data | Cursor-based pagination from the start | ~500 rows per table |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| RLS disabled on any table | Full data exposure — anyone with anon key reads all rows | Enable RLS on every table in the schema migration, verify with client SDK |
| `user_metadata` claims used in RLS policies | Users can modify their own metadata to escalate privileges | Use `app_metadata` (server-set) or a separate `profiles` table for role claims |
| Service role key exposed to client | Complete database bypass, admin access from browser | Service role key only in server-side env vars, never `NEXT_PUBLIC_` |
| Revalidation API route without secret | Cache can be busted by anyone | `REVALIDATE_SECRET` env var, reject requests without it |
| Storage bucket set to public without RLS | All images publicly accessible by URL enumeration | Private buckets with signed URLs for authenticated access |
| Image file type not validated server-side | SVG with embedded JS, malicious file execution | Validate MIME type server-side (not just client extension check) before accepting upload |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No upload progress on multi-image upload | Users don't know if upload is working, refresh and lose uploads | Per-file progress bar using XMLHttpRequest or fetch with ReadableStream |
| Blocking UI during stage transitions | Mobile user at job site frustrated by slow Kanban | Optimistic updates with rollback on error |
| Image gallery without tag filtering | 200-photo project becomes unusable scroll session | Tag filter UI (before/during/after/detail) as a first-class gallery control |
| Case study preview not representative of final output | Published case study looks different from what was previewed | Preview pane renders the exact same block components as cf.design public site |
| No unsaved changes warning in block editor | User navigates away and loses 30 minutes of case study work | `beforeunload` event + Next.js `router.events` block when form is dirty |
| Financial totals not currency-formatted | `$1249.5` instead of `$1,249.50` — looks unprofessional | `Intl.NumberFormat` with `currency: 'USD'` on all monetary display |
| Bulk image upload with no failure recovery | If 3 of 20 photos fail, user has no idea which ones | Track per-file status (pending/uploading/success/failed) in upload state |

---

## "Looks Done But Isn't" Checklist

- [ ] **RLS:** Table has RLS enabled AND has policies for all operations (SELECT, INSERT, UPDATE, DELETE) — verify by querying with client SDK (not SQL editor)
- [ ] **Auth middleware:** Middleware calls `getUser()` and refreshes the token on every request — not just on login
- [ ] **Image upload:** Uploads bypass Server Actions and go client-direct-to-Storage — verify by uploading a 5MB phone photo
- [ ] **Financial columns:** All monetary Postgres columns are `NUMERIC(12,2)` — verify schema with `\d table_name`
- [ ] **Block content:** Stored as `{ version: 1, blocks: [...] }` — not a raw array — verify in Supabase table editor
- [ ] **Revalidation endpoint:** Protected with secret token — verify by calling without secret (expect 401)
- [ ] **Realtime cleanup:** Every `channel.subscribe()` has a paired `removeChannel()` in useEffect cleanup — verify by navigating away and checking Realtime dashboard
- [ ] **Image metadata table:** `images` table exists in Postgres with project_id, storage_path, tag, sort_order — Storage is not the only source of truth
- [ ] **ISR paths:** Revalidation fires the correct path format matching cf.design's route structure — verify by checking that the published page actually updates

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Float columns for money | HIGH | Write migration: alter column to NUMERIC, recalculate and patch any affected aggregates, audit all historical values |
| No block content version | HIGH | Backfill version field via migration, write renderer fallback for unversioned content, test all existing case studies |
| Images stored via Storage `list()` only | HIGH | Backfill `images` table from Storage manifest, map each object to project_id and tag, switch all query paths |
| RLS misconfigured | MEDIUM | Enable/fix policies in migration, audit logs for unauthorized access during the gap, notify stakeholders |
| No upload progress UX | LOW | Add progress tracking to upload component, no schema changes needed |
| Missing Realtime cleanup | LOW | Add cleanup functions to all useEffect hooks, verify in browser memory profiler |
| Revalidation without secret | LOW | Add secret check to Route Handler, update Supabase webhook to include header |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| RLS enabled without policies | Foundation / Auth | Query every table with client SDK after login; confirm data returns |
| `getSession()` for auth | Foundation / Auth | Code review: no Server Component uses `getSession()` for authorization |
| Image upload via Server Actions | Image Management | Upload a 5MB test photo; confirm it succeeds |
| `storage.list()` as image source of truth | Image Management | Confirm `images` Postgres table exists and is queried for gallery rendering |
| Float monetary columns | Financial Tracking | `\d transactions` confirms NUMERIC(12,2) columns |
| Block content without version | Case Study Builder | Confirm blocks stored as `{ version: 1, blocks: [...] }` in DB |
| Unauthenticated revalidation endpoint | Publishing Flow | Call endpoint without secret; expect 401 |
| Realtime subscription leaks | CRM Pipeline (first Realtime usage) | Navigate to/from Kanban repeatedly; check memory and Realtime connection count |
| No optimistic updates on Kanban | CRM Pipeline | Test stage drag on throttled (3G) network; card should move instantly |
| Image gallery virtualization | Image Management | Load project with 200 photos; GPU/memory profile the gallery render |

---

## Sources

- Supabase RLS performance and best practices: https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv (HIGH confidence — official docs)
- Supabase RLS misconfigurations real-world incident: https://prosperasoft.com/blog/database/supabase/supabase-rls-issues/ (MEDIUM confidence — verified against official docs)
- Supabase SSR auth with Next.js — getUser vs getSession: https://supabase.com/docs/guides/auth/server-side/nextjs (HIGH confidence — official docs)
- AuthSessionMissingError in Next.js App Router: https://github.com/supabase/ssr/issues/107 (HIGH confidence — official GitHub issue)
- Next.js Server Action body size limit: https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions (HIGH confidence — official docs); production inconsistency: https://github.com/vercel/next.js/discussions/77505 (MEDIUM confidence — verified GitHub discussion)
- Supabase Storage `list()` performance degradation: https://supabase.com/docs/guides/storage/production/scaling (HIGH confidence — official docs)
- Supabase Storage pagination bug: https://github.com/supabase/storage/issues/686 (HIGH confidence — official GitHub issue)
- Supabase Realtime memory leak: https://github.com/supabase/supabase-js/issues/1204 (HIGH confidence — official GitHub issue)
- Floating point money in JavaScript: https://dev.to/benjamin_renoux/financial-precision-in-javascript-handle-money-without-losing-a-cent-1chc (MEDIUM confidence — multiple sources agree)
- ISR revalidation pitfalls with Supabase: https://github.com/orgs/supabase/discussions/19544 (MEDIUM confidence — verified against Next.js ISR docs)
- Next.js Server Actions hidden pitfalls: https://medium.com/@amit.akoka98/the-hidden-pitfalls-of-server-actions-in-next-js-a-real-world-lesson-1a8bc60759a9 (MEDIUM confidence — single source, patterns consistent with official docs)

---
*Pitfalls research for: Next.js + Supabase internal admin dashboard / CRM with image management, financial tracking, block-based case study builder*
*Researched: 2026-03-04*
