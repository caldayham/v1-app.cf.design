# Phase 6: Publishing - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Admin can publish a completed case study to the public cf.design site and have it appear as a fully SEO-indexed static page within seconds. Admin can unpublish to revert to draft. This phase covers the publish/unpublish workflow, ISR revalidation, public page rendering, and SEO metadata. It does NOT cover editing the case study content (Phase 5) or building new page templates for cf.design beyond case studies.

</domain>

<decisions>
## Implementation Decisions

### Publish Action UX
- Publish button lives in the editor toolbar, next to the existing Preview button
- Confirmation dialog before publishing ("Publish this case study to cf.design?")
- Toast notification with link to live page on success
- Auto-save any unsaved changes before publishing — admin never publishes stale content

### Published Page Appearance
- Reuse the existing CaseStudyPreview renderer for the public page — what you see in preview = what gets published
- Match the existing cf.design site header/footer pattern for consistency
- Both an index page (/case-studies listing all published studies) and individual pages (/case-studies/[slug])
- URL structure: /case-studies/[slug] (slug already generated from title in admin app)

### SEO & Social Sharing
- Meta description: auto-generated from first body block content (~160 chars), with optional admin override field
- OG image: first image block's photo used automatically
- Structured data: JSON-LD with Article schema (headline, image, datePublished, author: CF Design)
- URL keeps it simple — just /case-studies/[slug], no category prefixes

### Status Visibility
- Badge on each case study card in the list ("Draft" / "Published")
- Publish button in editor reflects state: "Publish" for drafts, "Unpublish" for published
- Published timestamp shown in editor/list ("Published on Jan 15, 2026")

### Claude's Discretion
- Exact confirmation dialog design and copy
- Toast notification styling and duration
- How ISR revalidation is triggered between admin app and public site (API route with secret, webhook, etc.)
- Error handling for failed revalidation
- Whether editing a published study shows "unpublished changes" or auto-updates the public page
- Badge styling and colors for draft/published states
- Index page layout (grid vs list, card design)

</decisions>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `CaseStudyPreview` (src/components/case-studies/case-study-preview.tsx): Full block renderer for all types (heading, body, image, quote, columns). Can be extracted/shared with public site.
- `EditorToolbar` (src/components/case-studies/editor-toolbar.tsx): Sticky toolbar with save indicator + Preview link. Publish button fits here naturally.
- `CaseStudyCard` (src/components/case-studies/case-study-card.tsx): List card component — needs status badge addition.
- `generateSlug()` in actions.ts: Already generates URL-friendly slugs from titles.

### Established Patterns
- Server actions pattern: All case study mutations use `"use server"` actions with `requireAuth()` + `revalidatePath()`
- Auto-save with debounce: 2-second debounce in editor, save status indicator (saved/saving/unsaved)
- Supabase client: Server-side via `createClient()` from `@/lib/supabase/server`
- Database schema: `case_studies` table has `status: "draft" | "published"` and `published_at: timestamp` fields already

### Integration Points
- Admin app (app.cf.design) needs to trigger ISR revalidation on public site (v3.material.cf.design)
- Public site (v3.material.cf.design) needs to read case study data from Supabase and render with CaseStudyPreview
- The /case-studies/[slug] route on public site needs to be created
- The /case-studies index route on public site needs to list published studies

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 06-publishing*
*Context gathered: 2026-03-05*
