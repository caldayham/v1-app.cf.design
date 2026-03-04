# Phase 1: Foundation - Research

**Researched:** 2026-03-04
**Domain:** Next.js App Router + Supabase Auth/Database + Dashboard Shell
**Confidence:** HIGH

## Summary

Phase 1 establishes a secure, deployable application skeleton: Next.js App Router project with Supabase integration (auth, database schema, RLS), a dashboard shell layout (dark sidebar + light content area), and role-based access control (admin vs team_member). This is a well-trodden path with mature tooling.

The standard stack is Next.js 15 App Router + @supabase/ssr for cookie-based server-side auth + shadcn/ui for the component library. Supabase provides auth, database (Postgres), and storage as a single platform. The key architectural decisions are: (1) use `getUser()` not `getSession()` for server-side auth verification, (2) store roles in a custom `users` table not in auth metadata, (3) write RLS policies in the same migration as table creation, and (4) use middleware for token refresh on every request.

**Primary recommendation:** Set up Next.js App Router with @supabase/ssr middleware pattern, shadcn/ui components, and Supabase migrations for all core tables with RLS from day one.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Dashboard shell: Dark sidebar (#121212) always visible on desktop, collapsible hamburger on mobile. Light content area (#F5F5F4)
- Sidebar contains navigation links for all future sections (Pipeline, Images, Financials, Case Studies, Settings) — non-foundation pages show "Coming soon" placeholder
- Brand accent color #4A5D4F for active nav states and primary actions
- Sans-serif typography (Inter) throughout
- Supabase Auth with email/password only — no OAuth, no magic links
- Login page is the only public route; everything else requires authentication
- Invite-based signup: admin sends email invite, recipient completes signup with password
- Session handled via @supabase/ssr with middleware for token refresh
- Server-side auth uses `getUser()` (not `getSession()`) per Supabase security guidance
- Two roles: admin and team_member stored in a `users` table (not Supabase auth metadata)
- Admin: full access to everything
- Team member: can log activity, upload photos, add notes, update engagement status. Cannot publish case studies, view full financials, or manage settings
- Role checked server-side on every protected action
- All core tables created in this phase: engagements, contacts, engagement_notes, engagement_images, transactions, case_studies, users
- RLS enabled on every table from day one with role-aware policies
- Financial columns use NUMERIC(12,2)
- Case study content stored as versioned JSONB: `{ version: 1, blocks: [...] }`
- Image metadata lives in `engagement_images` table — Supabase Storage `list()` is NOT used for querying images
- Material UI inspired aesthetic — card-based layouts, clear hierarchy, consistent spacing
- Color palette: primary dark #121212, surface #F5F5F4, accent #4A5D4F, secondary #8C7A6B, borders #E5E4E2

### Claude's Discretion
- Exact Supabase migration file structure and naming
- Middleware implementation details
- Loading states and error page designs
- Component library setup (shadcn/ui configuration)
- Tailwind theme configuration approach

### Deferred Ideas (OUT OF SCOPE)
- None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FOUN-01 | App initializes with Next.js App Router, Supabase client configured, and base layout (dark sidebar + light content area) | Next.js 15 + @supabase/ssr + shadcn/ui setup patterns documented below |
| FOUN-02 | Supabase database schema deployed with all core tables | Supabase migration pattern with SQL migrations in `supabase/migrations/` |
| FOUN-03 | RLS policies enforced on every table with role-based access | RLS policies using custom `users` table for role lookup documented below |
| AUTH-01 | Admin can invite team members via email | `supabase.auth.admin.inviteUserByEmail()` via server-side Route Handler |
| AUTH-02 | User can log in with email and password via Supabase Auth | `supabase.auth.signInWithPassword()` with @supabase/ssr cookie handling |
| AUTH-03 | User session persists across browser refresh | @supabase/ssr middleware refreshes tokens on every request |
| AUTH-04 | Admin has full access; team members have restricted access | Role stored in `users` table, checked server-side via helper function |
| AUTH-05 | Unauthenticated users are redirected to login | Middleware checks `getUser()` and redirects if no session |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 15.x | App Router framework | Latest stable with RSC and Server Actions |
| @supabase/supabase-js | 2.x | Supabase client (auth, database, storage) | Official SDK |
| @supabase/ssr | 0.5.x | Server-side cookie management for Supabase Auth | Official SSR package, replaces deprecated auth-helpers |
| tailwindcss | 4.x | Utility-first CSS | Default with Next.js 15, no config file needed (inline in globals.css) |
| typescript | 5.x | Type safety | Default with Next.js |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| shadcn/ui | latest (CLI) | Component library (Radix primitives + Tailwind) | All UI components — buttons, forms, cards, sidebar, etc. |
| @radix-ui/* | (via shadcn) | Accessible UI primitives | Installed as shadcn dependencies |
| lucide-react | latest | Icon library | Default icon set for shadcn/ui |
| next-themes | latest | Theme provider | If dark/light mode toggle needed (sidebar is always dark, content always light — may not need toggle) |
| supabase (CLI) | latest | Database migrations, local dev | Running `supabase init`, `supabase db push`, `supabase migration new` |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| shadcn/ui | MUI (Material UI) | User wants Material-inspired aesthetic but shadcn is lighter, more Next.js native. Use shadcn with Material-inspired styling. |
| Tailwind 4 | Tailwind 3 | Tailwind 4 is default with Next.js 15; uses CSS-based config instead of JS config file |
| @supabase/ssr | @supabase/auth-helpers-nextjs | auth-helpers is deprecated; @supabase/ssr is the replacement |

**Installation:**
```bash
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*"
npx supabase init
npx shadcn@latest init
npm install @supabase/supabase-js @supabase/ssr
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/
│   ├── (auth)/             # Auth group — login, signup (public routes)
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (dashboard)/        # Dashboard group — all protected routes
│   │   ├── layout.tsx      # Dashboard shell with sidebar
│   │   ├── page.tsx        # Dashboard home
│   │   ├── pipeline/page.tsx   # "Coming soon" placeholder
│   │   ├── images/page.tsx     # "Coming soon" placeholder
│   │   ├── financials/page.tsx # "Coming soon" placeholder
│   │   ├── case-studies/page.tsx # "Coming soon" placeholder
│   │   └── settings/page.tsx   # "Coming soon" placeholder (admin-only)
│   ├── auth/
│   │   ├── callback/route.ts  # Auth callback handler
│   │   └── confirm/route.ts   # Email confirmation handler
│   ├── api/
│   │   └── admin/
│   │       └── invite/route.ts # Admin invite endpoint
│   ├── layout.tsx          # Root layout
│   └── globals.css
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── sidebar.tsx         # Dashboard sidebar
│   ├── sidebar-nav.tsx     # Navigation items
│   └── user-nav.tsx        # User menu/logout
├── lib/
│   ├── supabase/
│   │   ├── client.ts       # Browser client
│   │   ├── server.ts       # Server client (cookies)
│   │   └── admin.ts        # Service role client (admin ops)
│   └── auth/
│       └── roles.ts        # Role checking utilities
├── middleware.ts            # Auth token refresh + route protection
└── types/
    └── database.ts         # Supabase generated types
supabase/
├── config.toml
└── migrations/
    ├── 00001_core_schema.sql  # All core tables
    └── 00002_rls_policies.sql # RLS policies (or combined with above)
```

### Pattern 1: Supabase Client Creation (Server)
**What:** Create Supabase server client with cookie handling
**When to use:** Every Server Component, Route Handler, Server Action
**Example:**
```typescript
// src/lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from Server Component — ignore
          }
        },
      },
    }
  )
}
```

### Pattern 2: Middleware for Auth Token Refresh
**What:** Refresh expired auth tokens on every request
**When to use:** middleware.ts at project root
**Example:**
```typescript
// src/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Do NOT use getSession() — use getUser() for security
  const { data: { user } } = await supabase.auth.getUser()

  // Redirect unauthenticated users to login
  if (!user && !request.nextUrl.pathname.startsWith('/login') && !request.nextUrl.pathname.startsWith('/auth')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

### Pattern 3: Role-Based Access Helper
**What:** Server-side role checking from custom `users` table
**When to use:** Protecting admin-only routes and actions
**Example:**
```typescript
// src/lib/auth/roles.ts
import { createClient } from '@/lib/supabase/server'

export type UserRole = 'admin' | 'team_member'

export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('users')
    .select('id, role, full_name, email')
    .eq('auth_id', user.id)
    .single()

  return profile
}

export async function requireRole(role: UserRole) {
  const user = await getCurrentUser()
  if (!user || user.role !== role) {
    throw new Error('Unauthorized')
  }
  return user
}
```

### Pattern 4: Admin Invite via Route Handler
**What:** Server-side invite using service_role key
**When to use:** Admin inviting team members
**Example:**
```typescript
// src/app/api/admin/invite/route.ts
import { createClient as createAdminClient } from '@/lib/supabase/admin'
import { requireRole } from '@/lib/auth/roles'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  await requireRole('admin')
  const { email } = await request.json()

  const adminClient = createAdminClient()
  const { data, error } = await adminClient.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ data })
}
```

### Anti-Patterns to Avoid
- **Using `getSession()` on the server:** Only reads JWT locally without server validation — spoofable. Always use `getUser()`.
- **Storing roles in Supabase auth metadata:** User can modify `user_metadata` via client. Store roles in a separate `users` table.
- **RLS policies referencing `user_metadata`:** Same reason — use `auth.uid()` to join to custom `users` table.
- **Exposing service_role key to the browser:** Admin operations (invites) must happen in Route Handlers, not client components.
- **Using Supabase Storage `list()` for image queries:** Slow and limited. Store metadata in `engagement_images` table, use Storage only for file URLs.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| JWT token refresh | Custom refresh logic | @supabase/ssr middleware | Race conditions, token expiry edge cases |
| Cookie handling for SSR auth | Manual cookie management | @supabase/ssr `createServerClient` | Handles httpOnly, secure, sameSite correctly |
| UI components (buttons, forms, etc.) | Custom from scratch | shadcn/ui | Accessible, themeable, well-tested |
| Email invites | Custom email sending | `supabase.auth.admin.inviteUserByEmail()` | Handles invite tokens, expiry, confirmation flow |
| Row-level security | Application-level filtering | Postgres RLS policies | Defense in depth — app bugs can't leak data |

**Key insight:** Supabase provides auth, database, and storage as an integrated platform. The value is using its built-in features (RLS, auth hooks, invite flow) rather than building parallel systems.

## Common Pitfalls

### Pitfall 1: Using getSession() for Auth Checks
**What goes wrong:** `getSession()` only validates JWT format and expiry locally. It does NOT verify with the auth server. A modified JWT passes `getSession()` but fails `getUser()`.
**Why it happens:** `getSession()` is faster (no network call) so developers default to it.
**How to avoid:** Always use `getUser()` in middleware and server-side auth checks. `getSession()` is acceptable only on the client for non-security-critical UI decisions.
**Warning signs:** Using `supabase.auth.getSession()` in middleware.ts or Route Handlers.

### Pitfall 2: RLS Policies Not Created with Tables
**What goes wrong:** Tables exist without RLS. Data is accessible to any authenticated user regardless of role.
**Why it happens:** Schema and policies created in separate steps; policies get forgotten.
**How to avoid:** Write `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` and `CREATE POLICY` in the same migration as `CREATE TABLE`.
**Warning signs:** Tables with `RLS disabled` in Supabase dashboard.

### Pitfall 3: @supabase/ssr Cookie Middleware Misconfiguration
**What goes wrong:** Auth tokens not refreshed, session drops randomly, "flash of unauthenticated content" on page load.
**Why it happens:** Middleware must set cookies on both the request AND response objects. Missing either causes token sync issues.
**How to avoid:** Follow the exact middleware pattern from Supabase docs — set on request.cookies AND supabaseResponse.cookies.
**Warning signs:** Intermittent auth failures, session lost after idle period.

### Pitfall 4: Floating Point for Financial Data
**What goes wrong:** 0.1 + 0.2 !== 0.3. Invoices show wrong totals.
**Why it happens:** JavaScript Number type is IEEE 754 float.
**How to avoid:** Use `NUMERIC(12,2)` in Postgres. Never aggregate in JavaScript — use SQL `SUM()`. Display values using `toFixed(2)` only for rendering.
**Warning signs:** Cent-level discrepancies in totals.

### Pitfall 5: Shared Schema Between Two Apps
**What goes wrong:** RLS policies for app.cf.design break public read access for cf.design.
**Why it happens:** `case_studies` table needs to be readable by both the admin app (authenticated) and the public site (anonymous/service role).
**How to avoid:** Write RLS SELECT policy that allows both `auth.uid() IS NOT NULL` for authenticated users AND a published flag check for anonymous access. Or use service_role on the public site's server-side fetches.
**Warning signs:** Public site can't read published case studies, or admin users can see unpublished ones.

## Code Examples

### Database Migration — Core Tables
```sql
-- supabase/migrations/00001_core_schema.sql

-- Users table (linked to auth.users)
CREATE TABLE public.users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'team_member' CHECK (role IN ('admin', 'team_member')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Engagements
CREATE TABLE public.engagements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name TEXT NOT NULL,
  project_type TEXT,
  stage TEXT NOT NULL DEFAULT 'interest' CHECK (stage IN ('interest', 'consultation', 'design', 'build', 'publication', 'integration')),
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Contacts
CREATE TABLE public.contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Engagement Notes
CREATE TABLE public.engagement_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Engagement Images
CREATE TABLE public.engagement_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  storage_path TEXT NOT NULL,
  filename TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  uploaded_by UUID REFERENCES public.users(id) NOT NULL,
  taken_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Transactions
CREATE TABLE public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('invoice', 'material', 'labor', 'subcontractor')),
  transaction_date DATE NOT NULL,
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Case Studies
CREATE TABLE public.case_studies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  content JSONB NOT NULL DEFAULT '{"version": 1, "blocks": []}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagement_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagement_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_studies ENABLE ROW LEVEL SECURITY;

-- Helper function: get user role
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.users WHERE auth_id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- RLS Policies

-- Users: all authenticated can read, only self can update
CREATE POLICY "Users can view all users" ON public.users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE TO authenticated USING (auth_id = auth.uid());

-- Engagements: all authenticated can read, all authenticated can insert/update
CREATE POLICY "Authenticated users can view engagements" ON public.engagements FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can create engagements" ON public.engagements FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update engagements" ON public.engagements FOR UPDATE TO authenticated USING (true);

-- Contacts: same as engagements
CREATE POLICY "Authenticated users can view contacts" ON public.contacts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage contacts" ON public.contacts FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update contacts" ON public.contacts FOR UPDATE TO authenticated USING (true);

-- Notes: all authenticated can read and create
CREATE POLICY "Authenticated users can view notes" ON public.engagement_notes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can create notes" ON public.engagement_notes FOR INSERT TO authenticated WITH CHECK (true);

-- Images: all authenticated can read and create
CREATE POLICY "Authenticated users can view images" ON public.engagement_images FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can upload images" ON public.engagement_images FOR INSERT TO authenticated WITH CHECK (true);

-- Transactions: admin can do everything, team_member can view only
CREATE POLICY "Authenticated users can view transactions" ON public.transactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can manage transactions" ON public.transactions FOR INSERT TO authenticated WITH CHECK ((SELECT public.get_user_role()) = 'admin');
CREATE POLICY "Admin can update transactions" ON public.transactions FOR UPDATE TO authenticated USING ((SELECT public.get_user_role()) = 'admin');
CREATE POLICY "Admin can delete transactions" ON public.transactions FOR DELETE TO authenticated USING ((SELECT public.get_user_role()) = 'admin');

-- Case Studies: all can read, admin can write, published readable by anon (for public site)
CREATE POLICY "Authenticated users can view case studies" ON public.case_studies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public can view published case studies" ON public.case_studies FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "Admin can manage case studies" ON public.case_studies FOR INSERT TO authenticated WITH CHECK ((SELECT public.get_user_role()) = 'admin');
CREATE POLICY "Admin can update case studies" ON public.case_studies FOR UPDATE TO authenticated USING ((SELECT public.get_user_role()) = 'admin');
CREATE POLICY "Admin can delete case studies" ON public.case_studies FOR DELETE TO authenticated USING ((SELECT public.get_user_role()) = 'admin');
```

### Auth Callback Handler
```typescript
// src/app/auth/callback/route.ts
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`)
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| @supabase/auth-helpers-nextjs | @supabase/ssr | 2024 | auth-helpers deprecated, ssr is the replacement |
| tailwind.config.ts | CSS-based config (globals.css) | Tailwind v4 (2025) | No config file needed, theme in CSS |
| `getSession()` server-side | `getUser()` server-side | 2024 security advisory | getSession doesn't validate JWT authenticity |
| Pages Router patterns | App Router (RSC + Server Actions) | Next.js 13-15 | New file-based routing, server-first architecture |

**Deprecated/outdated:**
- `@supabase/auth-helpers-nextjs`: Replaced by `@supabase/ssr`
- `getSession()` for security checks: Use `getUser()` instead
- `tailwind.config.ts`: Tailwind v4 uses CSS-based configuration

## Open Questions

1. **Supabase CLI version for migrations**
   - What we know: `supabase init` creates local config, `supabase migration new` creates SQL files
   - What's unclear: Whether to use `supabase db push` (direct push) or `supabase db reset` (drop + recreate) during development
   - Recommendation: Use `supabase db push` for development, link to hosted project for production

2. **Auth callback flow for invites**
   - What we know: `inviteUserByEmail()` sends an invite link. User clicks link and goes to redirect URL.
   - What's unclear: Exact PKCE flow not supported for invites. Callback needs to handle invite token exchange.
   - Recommendation: Use `auth/callback` route with `exchangeCodeForSession` — handles both login and invite flows

3. **User profile creation on signup**
   - What we know: Auth creates entry in `auth.users`, but custom `users` table needs a row too
   - What's unclear: Best trigger mechanism (DB trigger vs application code)
   - Recommendation: Use a Postgres trigger on `auth.users` INSERT to auto-create row in `public.users`. Alternatively, handle in the auth callback route.

## Sources

### Primary (HIGH confidence)
- Supabase official docs — Server-Side Auth for Next.js, @supabase/ssr setup
- Supabase official docs — Row Level Security, RBAC
- Supabase official docs — `auth.admin.inviteUserByEmail()`
- shadcn/ui official docs — Next.js installation
- Supabase official docs — `getUser()` vs `getSession()` security guidance

### Secondary (MEDIUM confidence)
- Next.js 15 + Tailwind v4 + shadcn/ui setup guides (2025)
- Supabase community discussions on role-based access patterns

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - well-documented, official packages
- Architecture: HIGH - follows official Supabase + Next.js patterns
- Pitfalls: HIGH - documented in official security advisories and community issues

**Research date:** 2026-03-04
**Valid until:** 2026-04-04 (30 days — stable stack)
