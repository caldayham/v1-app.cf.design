# Architecture Research

**Domain:** Internal admin dashboard — CRM pipeline, financial tracking, image management, block-based content editor with publishing
**Researched:** 2026-03-04
**Confidence:** HIGH (Next.js App Router + Supabase patterns are well-documented; all major claims verified against official docs)

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        BROWSER / CLIENT                              │
│  ┌──────────────┐  ┌───────────────┐  ┌────────────────────────┐   │
│  │  Pipeline    │  │  Image Mgmt   │  │   Case Study Builder   │   │
│  │  (Kanban)    │  │  (Gallery)    │  │   (Block Editor)       │   │
│  └──────┬───────┘  └───────┬───────┘  └───────────┬────────────┘   │
│         │                  │                       │                │
│  ┌──────┴───────────────────┴───────────────────────┴────────────┐  │
│  │              Shared UI Shell (Layout, Nav, Auth State)         │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                    (Server Actions / fetch)
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP SERVER (Vercel)                       │
│                                                                     │
│  ┌──────────────┐  ┌──────────────────────────────────────────┐    │
│  │  Proxy /     │  │              Route Handlers               │    │
│  │  middleware  │  │  /api/revalidate  (ISR trigger)           │    │
│  │  (token      │  │  /api/images      (upload pre-sign)       │    │
│  │   refresh)   │  └──────────────────────────────────────────┘    │
│  └──────────────┘                                                   │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    Server Components                          │   │
│  │  Pipeline pages │ Financial pages │ Case Study pages         │   │
│  │  (getClaims() auth check on every protected page)            │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    Server Actions                             │   │
│  │  engagement CRUD │ financial CRUD │ image tag/delete          │   │
│  │  case study CRUD │ publish/draft  │ user management           │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                              │
                    (Supabase client / @supabase/ssr)
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                         SUPABASE                                     │
│                                                                     │
│  ┌────────────┐  ┌─────────────┐  ┌──────────────┐  ┌──────────┐  │
│  │ PostgreSQL │  │    Auth     │  │   Storage    │  │ Realtime │  │
│  │ (all data) │  │ (sessions,  │  │ (images,     │  │ (future) │  │
│  │            │  │  RLS)       │  │  CDN served) │  │          │  │
│  └────────────┘  └─────────────┘  └──────────────┘  └──────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                    (ISR revalidation API call)
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                  cf.design (PUBLIC WEBSITE)                         │
│  Next.js ISR — static case study pages, SEO-indexed                 │
│  Shares same Supabase instance — reads published case_studies table │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Communicates With |
|-----------|----------------|-------------------|
| Proxy (middleware.ts) | Token refresh only — sets refreshed Supabase cookies on every request | Supabase Auth, all routes |
| Server Components | Render authenticated pages, call `getClaims()` to validate user, fetch initial data | Supabase DB (server client) |
| Server Actions | All data mutations (CRUD) — engagements, financials, images, case studies | Supabase DB, Storage |
| Route Handler `/api/revalidate` | Receives publish trigger from admin app, calls `revalidatePath()` on cf.design | cf.design Next.js app |
| Route Handler `/api/images/presign` | Issues pre-signed Supabase Storage URLs for direct browser-to-storage uploads | Supabase Storage |
| Pipeline (Kanban) Module | Drag-and-drop stage management for engagements across 6 stages | Server Actions (stage update) |
| Engagement Detail Module | Timeline, notes, client info, asset linking, stage progression | Server Actions, Image module |
| Image Management Module | Upload, tag, sort, bulk operations for 100-200+ photos per engagement | Supabase Storage, Server Actions |
| Financial Tracking Module | Transaction logging, P&L per engagement, business-wide cashflow | Supabase DB via Server Actions |
| Case Study Builder Module | Block editor (title/body/image/quote/container), live preview, draft/publish | Server Actions, Image module, Publishing |
| Publishing Module | Draft → Published state transition, triggers ISR revalidation on cf.design | Route Handler `/api/revalidate`, Supabase DB |
| Auth Module | Login, invite-based signup, role enforcement (admin vs team member) | Supabase Auth |

## Recommended Project Structure

```
src/
├── app/
│   ├── (auth)/                    # Unauthenticated routes — no sidebar shell
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── invite/
│   │   │   └── page.tsx           # Invite-based signup
│   │   └── layout.tsx             # Minimal layout (no nav)
│   │
│   ├── (dashboard)/               # All protected routes — share sidebar layout
│   │   ├── layout.tsx             # Sidebar + top nav shell; getClaims() check here
│   │   ├── page.tsx               # Dashboard home / overview
│   │   │
│   │   ├── pipeline/
│   │   │   ├── page.tsx           # Kanban board — all engagements
│   │   │   └── [id]/
│   │   │       ├── page.tsx       # Engagement detail
│   │   │       ├── images/
│   │   │       │   └── page.tsx   # Image gallery for this engagement
│   │   │       ├── financials/
│   │   │       │   └── page.tsx   # P&L for this engagement
│   │   │       └── case-study/
│   │   │           └── page.tsx   # Case study builder for this engagement
│   │   │
│   │   ├── financials/
│   │   │   └── page.tsx           # Business-wide cashflow / charts
│   │   │
│   │   └── settings/
│   │       └── page.tsx           # User management, invite, role config
│   │
│   └── api/
│       ├── revalidate/
│       │   └── route.ts           # Called by publish action → revalidates cf.design ISR
│       └── images/
│           └── presign/
│               └── route.ts       # Issues pre-signed URLs for direct Storage uploads
│
├── components/
│   ├── ui/                        # Primitive UI (buttons, inputs, modals) — shadcn/ui base
│   ├── layout/                    # Sidebar, TopNav, PageHeader
│   ├── pipeline/                  # KanbanBoard, KanbanColumn, EngagementCard
│   ├── images/                    # ImageGrid, ImageUploader, ImageTagSelector, BulkActions
│   ├── financials/                # TransactionForm, PLSummary, CashflowChart
│   ├── case-study/                # BlockEditor, BlockToolbar, LivePreview, BlockTypes/
│   └── shared/                    # StatusBadge, UserAvatar, ConfirmDialog, etc.
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser Supabase client (for client components)
│   │   └── server.ts             # Server Supabase client (for Server Components/Actions)
│   ├── actions/                   # All Server Actions
│   │   ├── engagements.ts
│   │   ├── images.ts
│   │   ├── financials.ts
│   │   ├── case-studies.ts
│   │   └── users.ts
│   ├── queries/                   # Reusable data-fetching functions (called from Server Components)
│   │   ├── engagements.ts
│   │   ├── financials.ts
│   │   └── case-studies.ts
│   └── utils/
│       ├── publish.ts             # ISR revalidation trigger utility
│       └── images.ts             # Image transform URL builder (Supabase transformations)
│
├── types/
│   ├── database.ts                # Generated Supabase types (supabase gen types)
│   ├── blocks.ts                  # Block editor content type definitions
│   └── domain.ts                  # Business domain types (Engagement, Stage, etc.)
│
└── middleware.ts                  # Token refresh only — do NOT enforce auth here
```

### Structure Rationale

- **(auth)/ vs (dashboard)/:** Route groups give each section its own root layout without affecting URL paths. Auth pages get a bare layout; dashboard pages share the sidebar shell. This avoids prop-drilling the authenticated user down through pages.
- **lib/actions/ as the mutation layer:** All Server Actions live here, not co-located in components. This makes them easy to audit for security, import across components, and test in isolation.
- **lib/queries/ separate from actions/:** Read and write operations separated by convention. Queries are called from Server Components (no "use server" needed). Actions require the `"use server"` directive.
- **components/ by feature domain:** Co-locating feature UI with its domain (pipeline/, case-study/, etc.) rather than by UI type prevents the components/ folder from becoming a dumping ground.
- **types/database.ts generated:** Supabase CLI generates this from the schema — never hand-write it. Regenerate after any schema migration.

## Architectural Patterns

### Pattern 1: Dual-Layer Auth (Middleware Refresh + Server Component Verification)

**What:** Middleware (proxy.ts) handles token refresh automatically on every request. Actual auth enforcement happens via `supabase.auth.getClaims()` in the dashboard layout Server Component.

**When to use:** Always. This is the Supabase-recommended pattern for Next.js App Router as of 2025. Never rely on middleware alone for authorization — CVE-2025-29927 demonstrated that middleware-only auth can be bypassed.

**Trade-offs:** Slight duplication (middleware + layout both touch auth), but the layout check is cryptographically verified (JWT signature validated), not just cookie-based.

**Example:**
```typescript
// middleware.ts — token refresh ONLY
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { /* get/set from request/response */ } }
  )
  // Refresh token — do not check auth here
  await supabase.auth.getClaims()
  return supabaseResponse
}

// app/(dashboard)/layout.tsx — actual enforcement
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({ children }) {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getClaims()
  if (!user || error) redirect('/login')
  return <DashboardShell user={user}>{children}</DashboardShell>
}
```

### Pattern 2: Server Actions for All Mutations

**What:** Data mutations (create, update, delete) are implemented as Server Actions (`"use server"` functions) rather than API routes. Client components call them like regular async functions.

**When to use:** All internal CRUD operations — stage changes, adding transactions, uploading image metadata, publishing case studies. Use Route Handlers only for external integrations (ISR revalidation webhook, pre-signed URL generation).

**Trade-offs:** Server Actions are faster (optimized request/response cycle), co-located with business logic, and have automatic CSRF protection. The downside is they are Next.js-specific — not portable to other frameworks.

**Example:**
```typescript
// lib/actions/engagements.ts
'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateEngagementStage(
  engagementId: string,
  newStage: EngagementStage
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getClaims()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase
    .from('engagements')
    .update({ stage: newStage, updated_at: new Date().toISOString() })
    .eq('id', engagementId)

  if (error) throw error
  revalidatePath('/pipeline')
}
```

### Pattern 3: JSONB Blocks for Case Study Content

**What:** Case study content is stored as a JSONB column in PostgreSQL containing an ordered array of typed block objects. Each block has a `type` and `content` field.

**When to use:** For this project's block editor. Avoids the complexity of a normalized block table while keeping content queryable. JSONB in Postgres supports indexing and filtering within the JSON structure if needed.

**Trade-offs:** Schema lives in application code (block type definitions), not in database constraints. Migrations are data migrations. Keeps editor flexibility high but requires Zod validation on save.

**Example:**
```typescript
// types/blocks.ts
export type Block =
  | { type: 'title'; content: { text: string } }
  | { type: 'body'; content: { html: string } }
  | { type: 'image'; content: { storageKey: string; caption?: string; alt: string } }
  | { type: 'quote'; content: { text: string; attribution?: string } }
  | { type: 'container'; content: { columns: Block[][] } }

// Database column: content jsonb — stores Block[]
// Validation on save with Zod before insert
```

### Pattern 4: Direct-to-Storage Uploads via Pre-signed URLs

**What:** Browser uploads images directly to Supabase Storage (bypassing the Next.js server) using pre-signed URLs issued by a Route Handler. Only metadata (filename, size, tag, engagementId) is written to Postgres via Server Action after upload completes.

**When to use:** For image uploads. Sending 200+ photos through the Next.js server would be slow and hit Vercel's 4.5MB body size limit on serverless functions.

**Trade-offs:** Two-step process (get URL, then upload) adds complexity. Pre-signed URLs expire (typically 60 seconds) so must be issued close to upload time. Worth it to handle bulk uploads at scale.

**Example:**
```typescript
// app/api/images/presign/route.ts
export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getClaims()
  if (!user) return new Response('Unauthorized', { status: 401 })

  const { filename, engagementId } = await request.json()
  const storagePath = `engagements/${engagementId}/${Date.now()}-${filename}`

  const { data, error } = await supabase.storage
    .from('project-images')
    .createSignedUploadUrl(storagePath)

  return Response.json({ uploadUrl: data?.signedUrl, storagePath })
}
```

### Pattern 5: On-Demand ISR Revalidation for Publishing

**What:** When a case study is published in the admin app, a Server Action calls an API Route Handler on the cf.design Next.js app (protected by a shared secret) which calls `revalidatePath('/case-studies/[slug]')`. cf.design serves the updated static page on the next request without a full rebuild.

**When to use:** Case study publish and unpublish actions. Also needed when case study content is edited after initial publish.

**Trade-offs:** Requires a shared secret environment variable between both Next.js apps. The cf.design app must expose the revalidation endpoint. Network call adds ~100-500ms to the publish action — acceptable since publishing is not latency-sensitive.

**Example:**
```typescript
// lib/utils/publish.ts
export async function triggerISRRevalidation(slug: string) {
  const response = await fetch(
    `${process.env.CF_DESIGN_URL}/api/revalidate`,
    {
      method: 'POST',
      headers: { 'x-revalidate-secret': process.env.ISR_REVALIDATE_SECRET! },
      body: JSON.stringify({ slug }),
    }
  )
  if (!response.ok) throw new Error('ISR revalidation failed')
}
```

## Data Flow

### Request Flow — Reading Data (Server Component)

```
Browser navigates to /pipeline
    ↓
middleware.ts: Refresh Supabase token → set updated cookies
    ↓
app/(dashboard)/layout.tsx: getClaims() → verify user → render layout
    ↓
app/(dashboard)/pipeline/page.tsx (Server Component)
    ↓
lib/queries/engagements.ts: supabase.from('engagements').select(...)
    ↓
Supabase PostgreSQL (RLS enforced by user session)
    ↓
Data returned → React renders KanbanBoard → HTML streamed to browser
```

### Request Flow — Mutating Data (Server Action)

```
User drags card to new stage on KanbanBoard (Client Component)
    ↓
Client calls: updateEngagementStage(id, newStage) [Server Action]
    ↓
Next.js executes on server: getClaims() → verify auth
    ↓
supabase.from('engagements').update({ stage: newStage })
    ↓
revalidatePath('/pipeline') → Next.js cache invalidated
    ↓
Browser receives updated data → KanbanBoard re-renders
```

### Request Flow — Image Upload

```
User selects photos in ImageUploader (Client Component)
    ↓
POST /api/images/presign → receives pre-signed Storage URLs
    ↓
Browser uploads files directly to Supabase Storage (bypasses Next.js server)
    ↓
Upload complete → Server Action: createImageRecord({ storageKey, tag, engagementId })
    ↓
Image metadata saved to 'images' table in Postgres
    ↓
revalidatePath('/pipeline/[id]/images') → gallery refreshes
```

### Request Flow — Publish Case Study

```
User clicks "Publish" in Case Study Builder
    ↓
Server Action: publishCaseStudy(id)
    ↓
1. Update case_studies.status = 'published', published_at = now()
2. Call triggerISRRevalidation(slug) → POST to cf.design /api/revalidate
    ↓
cf.design: revalidatePath('/case-studies/[slug]')
    ↓
Next visitor to cf.design/case-studies/[slug] gets regenerated static page
```

### State Management

```
Server Component (initial render)
    ↓ (passes props)
Client Components (interactive UI: drag-drop, forms, modals)
    ↓ (call on user action)
Server Actions (mutations)
    ↓ (revalidatePath triggers)
Server Component re-renders with fresh data
```

No global client-side state store (Redux, Zustand) needed. React state (`useState`) handles local UI state (modal open/close, drag state, form inputs). Server Components + Server Actions handle all data synchronization. This keeps the client bundle small and avoids cache invalidation complexity.

**Exception — Block Editor:** The block editor requires rich client-side interaction. Use React state for the in-progress block content (unsaved), and save to Supabase only on explicit user action (autosave every 30s or on "Save" click). Do not attempt to make the block editor a Server Component.

## Database Schema Overview

```
engagements
  id, client_name, stage (enum: 6 stages), created_at, updated_at
  notes (text), contact_info (jsonb)

engagement_timeline_events
  id, engagement_id (fk), type, description, created_at, created_by (fk users)

images
  id, engagement_id (fk), storage_key, tag (enum: before/during/after/detail/overview/diagram)
  filename, size_bytes, uploaded_at, uploaded_by (fk users)

transactions
  id, engagement_id (fk), type (revenue | cost), amount, description
  occurred_at, created_at, created_by (fk users)

case_studies
  id, engagement_id (fk unique), title, slug (unique)
  content (jsonb — Block[])   ← core block editor storage
  status (draft | published), published_at, created_at, updated_at

users (mirrors auth.users)
  id (= auth.users.id), email, role (admin | team_member), name, invited_by
```

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Supabase Auth | `@supabase/ssr` server client — `getClaims()` in every protected Server Component | Never use `getSession()` server-side — unverified claim |
| Supabase Storage | Pre-signed URLs for uploads; Supabase image transformation API for resizing | Use `project-images` bucket with per-engagement folder structure |
| Supabase DB | Server-side Supabase client in Server Actions and Server Components; RLS on all tables | Generate types with `supabase gen types typescript` after every migration |
| cf.design (public site) | HTTP POST to `/api/revalidate` endpoint with shared secret | cf.design must expose this endpoint and read `case_studies` from same Supabase project |
| Vercel CDN | Static assets served via Next.js image optimization; Supabase Storage has its own Smart CDN | Configure `next.config.js` remotePatterns to allow Supabase Storage domain |

### Internal Module Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Case Study Builder ↔ Image Management | Case study image blocks reference `storage_key` from `images` table; builder calls image queries to pick from uploaded images | Do not duplicate image storage — link, don't copy |
| Financial Module ↔ Engagement | Transactions always belong to an engagement (FK); financial summaries are computed queries, not stored | Avoid storing computed P&L — derive it fresh from transactions |
| Publishing Module ↔ Case Study Builder | Publishing is a state change (`draft → published`) plus ISR trigger — not a separate data store | Draft vs published is a status field, not separate tables |
| Pipeline ↔ All Modules | Engagement is the root entity. All modules (images, financials, case study) are children of an engagement record | Build engagement CRUD first — everything else depends on it |

## Anti-Patterns

### Anti-Pattern 1: Auth Enforcement in Middleware Only

**What people do:** Check cookies in `middleware.ts` and assume the user is authenticated if a session cookie exists.

**Why it's wrong:** CVE-2025-29927 (CVSS 9.1, patched in Next.js 15.2.3) demonstrated that Next.js middleware can be bypassed by crafting a specific header. Even with the patch, Supabase explicitly states that `getSession()` in server code returns unverified claims from the cookie.

**Do this instead:** Middleware refreshes tokens only. Every protected Server Component and Server Action calls `supabase.auth.getClaims()` which validates the JWT signature against published public keys.

### Anti-Pattern 2: Uploading Images Through the Next.js Server

**What people do:** Send image files as multipart form data to a Server Action or Route Handler, which then uploads to Supabase Storage.

**Why it's wrong:** Vercel serverless functions have a 4.5MB request body limit and a 10-second execution timeout. With 200+ photos per project, this will fail for bulk uploads and create terrible UX for large files.

**Do this instead:** Issue pre-signed upload URLs from the server. Browser uploads directly to Supabase Storage over TUS resumable protocol. Server only records metadata after upload completes.

### Anti-Pattern 3: Storing Computed Financial Aggregates

**What people do:** Cache P&L totals, cashflow balances, or running totals in the database to avoid recomputing them.

**Why it's wrong:** At this scale (2-4 users, hundreds of transactions), Postgres can compute aggregates in milliseconds. Stored aggregates go stale when transactions are edited or deleted, requiring complex cache invalidation logic.

**Do this instead:** Compute P&L and cashflow via SQL aggregation queries (`SUM`, `GROUP BY`) on the `transactions` table. Materialize in a database view if query complexity warrants it.

### Anti-Pattern 4: Global Client-Side State for Server Data

**What people do:** Fetch data in a Server Component, pass it to a Client Component, and then mirror it in Zustand/Redux for "state management."

**Why it's wrong:** Server Component data is already managed by React's server cache. Duplicating it in client state creates two sources of truth and complex sync logic. Server Actions + `revalidatePath` handle invalidation automatically.

**Do this instead:** Use React `useState` only for ephemeral UI state (modal open/close, hover, draft block content). Let Server Components own the data layer.

### Anti-Pattern 5: One Supabase Storage Bucket for Everything

**What people do:** Put all files (project images, avatars, documents) in a single bucket with flat naming.

**Why it's wrong:** RLS policies are per-bucket. Mixing file types makes it impossible to write clean policies (e.g., "team members can only access images for their engagements"). Also makes it hard to set different CORS, size limits, or CDN settings.

**Do this instead:** Separate buckets by purpose: `project-images` (authenticated, per-engagement folders), `user-avatars` (public reads), etc. Organize within buckets by `engagements/{engagement_id}/{filename}` for clean per-engagement RLS.

## Scaling Considerations

This app serves 2-4 concurrent users maximum — scaling is not a concern for this project's lifetime. These notes are for completeness only.

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 2-4 users (target) | Current architecture is correct — no changes needed. Supabase free tier handles this comfortably. |
| ~100 users | Enable Supabase connection pooling (PgBouncer). Add Postgres indexes on `engagement_id` FKs and `status` columns. |
| 1k+ users | Consider dedicated Supabase Pro instance. Separate read replica for financial aggregate queries. Edge caching for published case studies. |

### Scaling Priorities (if ever needed)

1. **First bottleneck:** Supabase connection limits — fix with connection pooling (already available on Supabase).
2. **Second bottleneck:** Image storage egress costs — fix by enabling Supabase Smart CDN cache headers and long `cache-control` values.

## Build Order Implications

Components have hard dependencies that constrain build order:

```
1. Auth + Supabase Setup
   ↓ (all features need auth)

2. Database Schema + RLS Policies
   ↓ (all features need tables)

3. Core Layout + Navigation Shell
   ↓ (all pages need the shell)

4. Engagement CRUD (Pipeline — read/write)
   ↓ (images, financials, case study are children of engagement)

5. Image Management
   ↓ (case study builder references images)

6. Financial Tracking
   ↓ (parallel to images — no dependency between them)

7. Case Study Builder
   ↓ (needs engagements + images to be meaningful)

8. Publishing Flow (ISR integration)
   ↓ (needs complete case study builder)

9. Polish: mobile UX, bulk operations, settings page
```

Do not build the case study builder before image management — the block editor's image block type needs to browse and select from uploaded images. Do not build publishing before the builder is functional.

## Sources

- [Supabase Auth Server-Side Next.js — getClaims() vs getSession() pattern](https://supabase.com/docs/guides/auth/server-side/nextjs) — HIGH confidence, official docs
- [CVE-2025-29927: Next.js Middleware Authorization Bypass](https://projectdiscovery.io/blog/nextjs-middleware-authorization-bypass) — HIGH confidence, verified against multiple security sources
- [Supabase Storage Architecture — TUS resumable uploads, Smart CDN, Image Transformations](https://supabase.com/docs/guides/storage) — HIGH confidence, official docs
- [Next.js Route Groups — official docs](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups) — HIGH confidence, official docs (version 16.1.6, last updated 2026-02-27)
- [Server Actions vs Route Handlers — Next.js official](https://nextjs.org/docs/app/getting-started/updating-data) — HIGH confidence, official docs
- [MakerKit Next.js + Supabase Architecture — layered onion pattern](https://makerkit.dev/docs/next-supabase/architecture) — MEDIUM confidence, production SaaS template
- [On-Demand ISR with Supabase Function Hooks](https://jonmeyers.io/blog/use-next-js-12-2-on-demand-isr-and-supabase-function-hooks-to-automatically-refresh-stale-data/) — MEDIUM confidence, WebSearch + verified against Next.js ISR docs
- [Tiptap + Supabase JSONB content storage pattern](https://dev.to/jqueryscript/tiptap-editor-nextjs-supabase-full-stack-rich-text-editing-with-backend-integration-40lj) — MEDIUM confidence, WebSearch + multiple implementations observed

---
*Architecture research for: Internal admin dashboard — CF Design (app.cf.design)*
*Researched: 2026-03-04*
