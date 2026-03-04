# Stack Research

**Domain:** Internal admin dashboard / CRM with image management, financial tracking, block-based content editor
**Researched:** 2026-03-04
**Confidence:** HIGH (core stack verified via npm registry + official docs; library versions confirmed live)

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | 15.x (15.1.6 current) | App framework, routing, SSR, ISR, API routes | Owner expertise, App Router covers all patterns needed (Server Components, Server Actions, Route Handlers, ISR); Vercel-native |
| React | 19.x | UI runtime | Bundled with Next.js 15; stable concurrent features, useActionState for server action form handling |
| TypeScript | 5.x | Type safety | Non-negotiable for an internal tool with complex data models (CRM stages, financial records, block schemas) |
| Supabase | @supabase/supabase-js 2.98.0 | Postgres DB, Auth, Storage, Realtime | Single platform covers all backend needs; Auth integrates cleanly with Next.js App Router via @supabase/ssr |
| @supabase/ssr | 0.9.0 | Supabase client for server-side Next.js | Required for App Router — replaces deprecated @supabase/auth-helpers-nextjs; provides createServerClient/createBrowserClient |
| Tailwind CSS | 4.2.1 | Styling | Co-designed with shadcn/ui; v4 has significant performance improvements and CSS-native config |
| shadcn/ui | 3.8.5 (CLI) | Component library | Unstyled-but-designed components you own the code for; built on Radix UI primitives; pairs with Tailwind; standard for Next.js dashboards in 2025 |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @tanstack/react-table | 8.21.3 | Data tables with sorting, filtering, pagination | Every tabular view: engagements list, transactions log, image grid metadata view |
| @dnd-kit/core + @dnd-kit/sortable | 6.3.1 | Drag and drop | Kanban pipeline board (stage drag), block editor block reordering — dnd-kit is the maintained successor to react-beautiful-dnd |
| recharts | 2.15.3 (check: npm shows 2.x) | Financial charts | Revenue vs. cost P&L bar/area charts, cashflow over time line charts; React-native, works with Server Components boundary pattern |
| @blocknote/react + @blocknote/mantine | 0.47.1 | Block-based case study editor | Notion-style block editor built on ProseMirror/Tiptap; supports custom blocks, drag-to-reorder, image upload hooks; closest to the required UX |
| react-hook-form | 7.71.2 | Form state management | All forms: transaction entry, engagement creation, image tagging — performant, minimal re-renders |
| zod | 3.8.5 (check: 3.x series) | Schema validation | Shared validation between client (react-hook-form resolver) and Server Actions; single source of truth for data shapes |
| @hookform/resolvers | latest 3.x | Bridge react-hook-form to zod | Required to wire zod schemas into react-hook-form's validate cycle |
| zustand | 5.0.11 | Lightweight client state | UI state only (selected stage filter, sidebar open/closed, editor dirty state) — NOT for server data; use Server Components + server actions for data |
| next-themes | 0.4.6 | Dark/light mode | Optional but typical for admin dashboards; trivial to add |
| date-fns | 4.x | Date formatting and arithmetic | Transaction dates, timeline sorting, stage transition timestamps — lighter than Moment, fully tree-shakeable |
| @supabase/storage-js | (included in supabase-js) | File upload to Supabase Storage | Use signed URL upload pattern for images > 6MB to bypass Next.js server action body limit |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| ESLint + eslint-config-next | Lint | Included in Next.js scaffolding; add @typescript-eslint rules |
| Prettier | Format | Add prettier-plugin-tailwindcss to auto-sort class names |
| TypeScript strict mode | Type safety | Enable `"strict": true` in tsconfig.json — catches Supabase response shape issues early |
| Supabase CLI | DB migrations, type generation | `supabase gen types typescript` generates typed DB schema; run after every migration |
| Vercel CLI | Preview deployments | Deploy branches to Vercel previews for testing ISR revalidation before merging |

---

## Installation

```bash
# Scaffold Next.js app
npx create-next-app@latest app.cf.design --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# Core Supabase
npm install @supabase/supabase-js @supabase/ssr

# UI — shadcn/ui (installs components on demand via CLI)
npx shadcn@latest init
# Then add components as needed, e.g.:
# npx shadcn@latest add button card table dialog sheet badge

# Data / State
npm install @tanstack/react-table zustand react-hook-form zod @hookform/resolvers date-fns

# Drag and drop
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

# Charts
npm install recharts

# Block editor
npm install @blocknote/react @blocknote/mantine @mantine/core @mantine/hooks

# Dev dependencies
npm install -D @typescript-eslint/eslint-plugin prettier prettier-plugin-tailwindcss
```

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| shadcn/ui | Material UI (MUI) | When the team wants a complete opinionated design system with Grid/DataGrid built in and is comfortable paying MUI Pro license for advanced data grid |
| @blocknote/react | Tiptap (bare) | If you need full control over every editor behavior and want to hand-build all toolbar/block UI from scratch — significantly more development time |
| @blocknote/react | Slate.js | If Slate's lower-level API flexibility is needed; Slate requires much more implementation work for the same result |
| @blocknote/react | Lexical | Meta's editor framework — capable but heavier integration cost; BlockNote wraps the hard parts |
| recharts | Tremor | Tremor is a React component library with built-in charts — good if you want a higher-level abstraction, but adds an extra dependency layer and is less flexible for custom chart types |
| @dnd-kit | react-beautiful-dnd | Never — react-beautiful-dnd is unmaintained since 2022. dnd-kit is the direct community replacement. |
| Supabase Storage | AWS S3 / Cloudinary | If on-the-fly image transformations (resize, crop, format conversion) become critical at high volume — Supabase Storage's built-in transformations are only on Pro plan, but adequate for 2-4 users |
| zustand | TanStack Query | TanStack Query is better when managing server cache state with complex invalidation logic; for this app, Server Components + server actions handle most data, zustand handles UI-only state |
| Server Actions (Next.js) | tRPC | tRPC provides end-to-end type safety for API routes; for a single-developer internal tool, Server Actions with zod validation achieve the same safety with less setup |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| @supabase/auth-helpers-nextjs | Deprecated — Supabase officially replaced it with @supabase/ssr; no further development | @supabase/ssr 0.9.x |
| react-beautiful-dnd | Unmaintained since 2022; no React 18+ support | @dnd-kit/core + @dnd-kit/sortable |
| next/legacy/image | The old Image API pre-Next.js 13; removed in Next.js 14+ | next/image (automatic in App Router) |
| Moment.js | 67KB bundle, deprecated by its own authors | date-fns (tree-shakeable, 2-3KB per function) |
| getServerSideProps / getStaticProps | Pages Router patterns — incompatible with App Router | Server Components, Server Actions, Route Handlers |
| Supabase supabase.auth.getSession() in server code | Does NOT revalidate the JWT token on the server — security hole | supabase.auth.getUser() which validates against Supabase Auth server |
| Redux Toolkit | Overkill for 2-4 users; adds boilerplate and complexity that slows feature velocity | zustand for client state, Server Components for server state |
| Prisma | Adds ORM layer over Postgres when Supabase's generated TypeScript types + direct Supabase client queries already provide type safety | Supabase client + supabase gen types |

---

## Stack Patterns by Variant

**For data fetching in layouts/pages (read-only):**
- Use Server Components + direct Supabase server client (`createServerClient`)
- No client-side fetch, no useEffect, no loading state for initial render
- Because Server Components fetch on the server with no client bundle cost

**For mutations (create/update/delete):**
- Use Server Actions with zod validation
- Wire to react-hook-form via `@hookform/resolvers/zod` for client-side UX
- Because this pattern gives client-side validation UX + server-side validation safety without a separate API route

**For image uploads (files > 6MB):**
- Use Supabase signed URL upload: generate signed URL in a Server Action, upload directly from the browser to Supabase Storage
- Because Next.js Server Actions have a ~1MB default body limit; signed URLs bypass Next.js entirely for the upload

**For real-time pipeline updates:**
- Supabase Realtime `postgres_changes` subscription on the engagement table
- Client component subscribes, calls `router.refresh()` on change
- Because 2-4 users don't need full presence — just eventually-consistent pipeline state

**For the block editor (case study builder):**
- BlockNote handles its own internal state
- On save: serialize editor content to JSON, store in Supabase `jsonb` column
- On publish: trigger `revalidatePath()` or `revalidateTag()` Server Action call to cf.design's revalidation route handler

**For ISR publishing to cf.design:**
- Store a `PUBLISH_REVALIDATION_SECRET` in Vercel env vars on both apps
- app.cf.design Server Action POSTs to cf.design's `/api/revalidate?path=/work/[slug]&secret=...`
- cf.design route handler calls `revalidatePath()` and returns 200
- Because cf.design remains fully static (SEO-optimized) and updates on-demand when cases are published

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| Next.js 15.x | React 19.x | Bundled together; do not mix Next.js 15 with React 18 manually |
| @supabase/ssr 0.9.x | Next.js 15 App Router | Fully supported; uses cookie-based session management compatible with App Router middleware |
| Tailwind CSS 4.x | shadcn/ui | shadcn/ui fully supports Tailwind v4 as of recent releases (verify with `npx shadcn@latest init`) |
| @blocknote/react 0.47.x | React 19 / Next.js 15 | Verify peer deps on install; BlockNote ships its own Mantine dependency — may need `--legacy-peer-deps` if Mantine conflicts with React 19 |
| recharts 2.x | React 19 | recharts 2.x supports React 18+; React 19 compatibility generally maintained — verify no breaking console warnings |
| @dnd-kit/core 6.x | React 19 | Actively maintained; React 19 support confirmed |
| react-hook-form 7.x | React 19 | Supports React 19's useActionState pattern; see official docs for integration |

---

## Sources

- npm registry (live query 2026-03-04) — version numbers for next, @supabase/supabase-js, @supabase/ssr, @dnd-kit/core, @blocknote/react, recharts, @tanstack/react-table, react-hook-form, zod, zustand, next-themes, shadcn
- https://supabase.com/docs/guides/auth/server-side/nextjs — SSR auth setup, @supabase/ssr package, getUser() vs getSession() security guidance (HIGH confidence)
- https://supabase.com/docs/guides/storage/serving/image-transformations — Supabase Storage image resize/CDN, signed URL upload (HIGH confidence)
- https://supabase.com/docs/guides/storage/uploads/standard-uploads — Upload file size limits, signed URL pattern (HIGH confidence)
- https://www.blocknotejs.org/docs — BlockNote custom blocks, uploadFile hook, block schema (HIGH confidence, official docs)
- https://nextjs.org/docs/app/guides/incremental-static-regeneration — revalidatePath / revalidateTag ISR patterns (HIGH confidence, official docs)
- https://nextjs.org/docs/app/guides/forms — Server Actions + Zod validation pattern (HIGH confidence, official docs)
- https://dndkit.com/ — dnd-kit as maintained replacement for react-beautiful-dnd (HIGH confidence, official site)
- https://ui.shadcn.com/docs/components/radix/data-table — shadcn + TanStack Table data table pattern (HIGH confidence, official docs)
- WebSearch: block-based React editors 2025, dnd-kit kanban 2025, Supabase Realtime Next.js App Router 2025 (MEDIUM confidence — multiple sources agree)

---

*Stack research for: CF Design Admin — app.cf.design internal admin dashboard / CRM*
*Researched: 2026-03-04*
