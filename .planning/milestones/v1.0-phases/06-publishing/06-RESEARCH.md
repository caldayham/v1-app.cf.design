# Phase 6: Publishing - Research

**Researched:** 2026-03-05
**Domain:** Next.js ISR, SEO metadata, cross-app revalidation, Supabase publishing workflow
**Confidence:** HIGH

## Summary

Phase 6 connects the admin app (app.cf.design) to the public site (v3.material.cf.design) through a publish/unpublish workflow. The admin app already has `case_studies` table with `status` and `published_at` fields, and a full `CaseStudyPreview` renderer. The public site uses Drizzle ORM with direct Postgres connection (same Supabase database). The core challenge is: (1) adding publish/unpublish server actions in the admin app, (2) creating public pages on v3.material.cf.design that read from the shared database, (3) triggering ISR revalidation across apps, and (4) injecting proper SEO metadata.

**Primary recommendation:** Use Next.js `revalidateTag` with on-demand ISR via an API route on the public site, secured by a shared secret. The admin app calls this route after publish/unpublish. Public pages use `generateStaticParams` + dynamic rendering with ISR caching.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Publish button lives in the editor toolbar, next to the existing Preview button
- Confirmation dialog before publishing ("Publish this case study to cf.design?")
- Toast notification with link to live page on success
- Auto-save any unsaved changes before publishing
- Reuse existing CaseStudyPreview renderer for public page
- Match existing cf.design site header/footer pattern
- Both index page (/case-studies) and individual pages (/case-studies/[slug])
- URL structure: /case-studies/[slug]
- Meta description: auto-generated from first body block (~160 chars), with optional admin override
- OG image: first image block's photo used automatically
- Structured data: JSON-LD with Article schema
- Badge on each case study card ("Draft" / "Published")
- Publish button reflects state: "Publish" for drafts, "Unpublish" for published
- Published timestamp shown in editor/list

### Claude's Discretion
- Exact confirmation dialog design and copy
- Toast notification styling and duration
- How ISR revalidation is triggered (API route with secret, webhook, etc.)
- Error handling for failed revalidation
- Whether editing a published study shows "unpublished changes" or auto-updates
- Badge styling and colors
- Index page layout (grid vs list, card design)

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PUBL-01 | Admin can publish a case study, saves to Supabase, triggers ISR revalidation | Publish server action + revalidation API route pattern |
| PUBL-02 | Published case studies appear as static pages with full SEO | Next.js generateMetadata + JSON-LD + ISR on public site |
| PUBL-03 | Admin can unpublish (revert to draft, trigger revalidation) | Unpublish action + same revalidation flow |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.1.6 | Both apps already use this | ISR, generateMetadata, Route Handlers built-in |
| @supabase/supabase-js | 2.98.0 | Admin app database access | Already in admin app |
| Drizzle ORM | 0.45.1 | Public site database access | Already in public site |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| next/og (built-in) | - | OG image generation | If dynamic OG images needed (not needed here — use photo URL directly) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| API route revalidation | Supabase webhooks | More complex setup, requires webhook infrastructure |
| On-demand ISR | Full rebuild on publish | Slow for single page changes, defeats ISR purpose |

**Installation:** No new packages needed. Both apps already have everything required.

## Architecture Patterns

### Cross-App Communication
```
Admin App (app.cf.design)              Public Site (v3.material.cf.design)
┌─────────────────────┐                ┌──────────────────────────┐
│ Publish action       │───HTTP POST──▶│ /api/revalidate          │
│ - Update status      │               │ - Verify secret          │
│ - Set published_at   │               │ - revalidatePath/Tag     │
│ - Call revalidate    │               │ - Return success/fail    │
└─────────────────────┘                └──────────────────────────┘
                                                  │
                                       ┌──────────▼──────────────┐
                                       │ /case-studies/[slug]     │
                                       │ - Read from Supabase DB  │
                                       │ - Render with shared     │
                                       │   preview component      │
                                       │ - generateMetadata()     │
                                       └──────────────────────────┘
```

### Pattern 1: Publish Server Action (Admin App)
**What:** Server action that updates status, saves content, and triggers cross-app revalidation
**When to use:** On publish/unpublish button click

```typescript
// Source: Next.js Server Actions pattern (already used in admin app)
"use server";

export async function publishCaseStudy(caseStudyId: string) {
  await requireAuth();
  const supabase = await createClient();

  // Auto-save current content first (already saved via debounce, but ensure)
  const { data, error } = await supabase
    .from("case_studies")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
    })
    .eq("id", caseStudyId)
    .select("slug")
    .single();

  if (error) throw error;

  // Trigger ISR revalidation on public site
  await triggerRevalidation(data.slug);

  revalidatePath("/case-studies");
  return { success: true, slug: data.slug };
}
```

### Pattern 2: Revalidation API Route (Public Site)
**What:** Route Handler on public site that accepts revalidation requests from admin
**When to use:** Called by admin app after publish/unpublish

```typescript
// Source: Next.js on-demand revalidation docs
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { secret, slug } = await request.json();

  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }

  // Revalidate both the specific page and the index
  revalidatePath(`/case-studies/${slug}`);
  revalidatePath("/case-studies");

  return NextResponse.json({ revalidated: true });
}
```

### Pattern 3: Public Case Study Page with ISR
**What:** Static page on public site that renders published case study with SEO metadata
**When to use:** /case-studies/[slug] route

```typescript
// Source: Next.js App Router generateMetadata + generateStaticParams
import { Metadata } from "next";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const caseStudy = await getCaseStudy(params.slug);
  if (!caseStudy) return {};

  const description = extractDescription(caseStudy.content);
  const ogImage = extractFirstImage(caseStudy.content);

  return {
    title: caseStudy.title,
    description,
    openGraph: {
      title: caseStudy.title,
      description,
      images: ogImage ? [ogImage] : [],
      type: "article",
    },
  };
}
```

### Pattern 4: JSON-LD Structured Data
**What:** Article schema embedded in page for search engines
**When to use:** On every published case study page

```typescript
// Inline JSON-LD in page component
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: caseStudy.title,
  image: firstImageUrl,
  datePublished: caseStudy.published_at,
  author: { "@type": "Organization", name: "CF Design" },
};

return (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
    {/* page content */}
  </>
);
```

### Anti-Patterns to Avoid
- **Client-side revalidation:** Never trigger revalidation from the browser — always from server actions
- **Polling for revalidation status:** ISR is near-instant; no need to poll
- **Building CaseStudyPreview twice:** Share or duplicate the component; don't create a separate renderer

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| SEO metadata | Custom meta tag injection | Next.js `generateMetadata` | Built-in, handles edge cases, SSR-safe |
| Structured data | Custom JSON-LD builder | Simple object literal + JSON.stringify | Schema.org Article is simple enough |
| ISR revalidation | Custom cache invalidation | `revalidatePath` / `revalidateTag` | Built into Next.js, handles CDN purge |
| Toast notifications | Custom toast system | Simple state-based toast (already have patterns) | Admin app likely has toast pattern |
| Confirmation dialogs | Custom modal | HTML `<dialog>` or existing dialog component | Admin app already has dialog patterns |

**Key insight:** This phase is mostly wiring — connecting existing pieces. The CaseStudyPreview renderer exists, the database schema exists, the server action pattern exists. New code is primarily: publish/unpublish actions, revalidation API route, and public site pages.

## Common Pitfalls

### Pitfall 1: Stale ISR Cache
**What goes wrong:** Published content doesn't appear on public site after publish
**Why it happens:** ISR cache not properly invalidated, or revalidation call fails silently
**How to avoid:** Always await the revalidation call; log errors; show toast on failure
**Warning signs:** Content visible in database but not on public page

### Pitfall 2: Shared Component Drift
**What goes wrong:** CaseStudyPreview renders differently on admin vs public site
**Why it happens:** Component duplicated between apps, one gets updated, other doesn't
**How to avoid:** Either use a shared package, or accept duplication and document both locations. Given this is a small project, duplicating the component into the public site is simpler than setting up a shared package.
**Warning signs:** Visual differences between preview and published page

### Pitfall 3: Missing Supabase Public Access
**What goes wrong:** Public site can't read case study data
**Why it happens:** RLS policies block unauthenticated reads on case_studies table
**How to avoid:** The public site uses Drizzle with a direct Postgres connection string (bypasses RLS). Ensure the connection string has appropriate read access. Alternatively, add an RLS policy for public reads on published studies.
**Warning signs:** 403/empty response when public site queries case_studies

### Pitfall 4: Image URLs in Public Context
**What goes wrong:** Images in case study blocks show broken links on public site
**Why it happens:** Image URLs reference Supabase Storage with paths that require the correct Supabase URL
**How to avoid:** Store the full Supabase URL as an environment variable on the public site, or use public bucket URLs. The CaseStudyPreview already takes `supabaseUrl` as a prop.
**Warning signs:** Broken images on published pages

### Pitfall 5: Slug Uniqueness
**What goes wrong:** Two case studies with similar titles generate the same slug
**Why it happens:** `generateSlug` doesn't check for uniqueness
**How to avoid:** Add unique constraint on `slug` column (if not already), handle conflict in publish action
**Warning signs:** Database error on publish, or wrong case study served

## Code Examples

### Helper: Extract Meta Description from Content
```typescript
function extractDescription(content: CaseStudyContent): string {
  const bodyBlock = content.blocks.find((b) => b.type === "body");
  if (!bodyBlock || bodyBlock.type !== "body") return "";

  // Extract plain text from Tiptap JSONContent
  function extractText(node: JSONContent): string {
    if (node.text) return node.text;
    if (node.content) return node.content.map(extractText).join("");
    return "";
  }

  const text = extractText(bodyBlock.content.richText);
  return text.slice(0, 160).trim();
}
```

### Helper: Extract First Image URL
```typescript
function extractFirstImage(
  content: CaseStudyContent,
  supabaseUrl: string
): string | null {
  const imageBlock = content.blocks.find((b) => b.type === "image");
  if (!imageBlock || imageBlock.type !== "image" || !imageBlock.content.imageId)
    return null;

  return `${supabaseUrl}/storage/v1/object/public/engagement-images/${imageBlock.content.storagePath}`;
}
```

### Cross-App Revalidation Trigger
```typescript
async function triggerRevalidation(slug: string): Promise<void> {
  const publicSiteUrl = process.env.PUBLIC_SITE_URL; // e.g., https://cf.design
  const secret = process.env.REVALIDATION_SECRET;

  if (!publicSiteUrl || !secret) {
    console.warn("Revalidation not configured — skipping");
    return;
  }

  const res = await fetch(`${publicSiteUrl}/api/revalidate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, slug }),
  });

  if (!res.ok) {
    console.error("Revalidation failed:", await res.text());
    // Don't throw — publish succeeded, revalidation is best-effort
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| getStaticProps + revalidate | App Router generateStaticParams + revalidatePath | Next.js 13+ (2023) | Simpler API, built into App Router |
| next-seo package | Built-in generateMetadata | Next.js 13+ (2023) | No extra dependency |
| Custom OG image generation | next/og (Satori) | Next.js 13+ | Built-in, but not needed here |
| ISR with fallback: 'blocking' | Dynamic rendering + on-demand revalidation | Next.js 13+ | More control, faster updates |

**Deprecated/outdated:**
- `getStaticProps` / `getServerSideProps`: Replaced by App Router patterns
- `next-seo` package: Replaced by built-in `generateMetadata`

## Cross-Codebase Considerations

### Database Access Pattern Difference
The admin app uses **Supabase JS client** (with RLS). The public site uses **Drizzle ORM with direct Postgres** (bypasses RLS). This means:
- Admin app: `supabase.from("case_studies").select(...)` — subject to RLS policies
- Public site: `db.query.caseStudies.findMany(...)` — direct SQL, no RLS

**Impact:** The public site needs a Drizzle schema definition for the `case_studies` table. Check if it already exists in the Drizzle schema. If not, it must be added.

### Shared Assets Between Apps
The `CaseStudyPreview` component lives in `app.cf.design/src/components/case-studies/case-study-preview.tsx`. For the public site, either:
1. **Copy the component** into v3.material.cf.design (simpler, acceptable for a 2-4 user app)
2. **Create a shared package** (overkill for this project)

Recommendation: Copy the component and its type definitions into the public site.

### Environment Variables Needed
**Admin app (app.cf.design):**
- `PUBLIC_SITE_URL` — URL of the public site for revalidation calls
- `REVALIDATION_SECRET` — Shared secret for revalidation API

**Public site (v3.material.cf.design):**
- `REVALIDATION_SECRET` — Must match admin app's secret
- `NEXT_PUBLIC_SUPABASE_URL` or `SUPABASE_URL` — For image URLs in CaseStudyPreview

## Open Questions

1. **Does the public site's Drizzle schema include `case_studies` table?**
   - What we know: Public site uses Drizzle with `src/db/schema` — need to check if case_studies table is defined
   - Recommendation: Check and add if missing

2. **Public site header/footer pattern**
   - What we know: Context says "match existing cf.design site header/footer pattern"
   - Recommendation: Inspect public site layout to match its visual structure

## Sources

### Primary (HIGH confidence)
- Codebase inspection: admin app actions.ts, editor-toolbar.tsx, case-study-preview.tsx, types/case-studies.ts
- Codebase inspection: public site db/index.ts, package.json
- Next.js App Router ISR, generateMetadata — well-established patterns

### Secondary (MEDIUM confidence)
- Cross-app revalidation via API route — standard pattern, commonly documented

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - both apps already set up, no new dependencies needed
- Architecture: HIGH - straightforward wiring of existing patterns
- Pitfalls: HIGH - common ISR/SEO pitfalls well documented

**Research date:** 2026-03-05
**Valid until:** 2026-04-05 (stable patterns, no fast-moving dependencies)
