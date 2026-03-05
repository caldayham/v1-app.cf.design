# Phase 7: Mobile Polish - Research

**Researched:** 2026-03-05
**Domain:** Mobile UX / Responsive Design / Tailwind CSS
**Confidence:** HIGH

## Summary

Phase 7 is a hardening pass that makes existing workflows frictionless on mobile devices. No new features are added; the focus is entirely on responsive layout, touch interaction, and mobile-specific input patterns. The primary user persona is a construction worker on a job site using their phone to log photos, notes, and transactions.

The codebase already uses Tailwind CSS with some responsive prefixes (`lg:`, `sm:`), and the sidebar already has a working mobile hamburger toggle. The main areas needing attention are: (1) engagement detail layout which uses a fixed `w-80` sidebar that doesn't stack on mobile, (2) the kanban board which needs a list-view fallback since drag-and-drop is impractical on mobile, (3) the upload zone which needs `capture` attribute for mobile camera access, and (4) the note input which needs to become a sticky bottom bar on mobile per user requirements.

**Primary recommendation:** Use Tailwind responsive breakpoints (`lg:` for desktop, below for mobile-first) and a custom `useIsMobile` hook for conditional rendering where CSS-only solutions are insufficient (e.g., kanban list vs column view).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Kanban board on mobile: Replace kanban columns with a filterable list view on mobile (grouped by stage, tap to expand/collapse)
- No drag-and-drop on mobile — use an alternative move mechanism
- Note input should be a sticky bottom bar on mobile — always accessible without scrolling, like a chat input
- Kanban must use a list fallback on mobile (not columns)

### Claude's Discretion
- Stage filter pills and card tap behavior on kanban list view
- Layout stacking approach on engagement detail for mobile
- Stage selector format on mobile
- Stage history visibility on mobile
- Mobile upload experience button arrangement
- Drag-and-drop zone adaptation for mobile
- Tag selection and upload progress display on mobile
- Dialog/form format on mobile (full-screen sheet vs dialog)
- Touch target minimum sizing
- Create engagement form simplification for mobile
- Navigation pattern (hamburger vs bottom nav)

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| RESP-01 | Sidebar navigation collapses on mobile | Sidebar already has hamburger toggle; needs touch target sizing review and padding adjustments for mobile |
| RESP-02 | Kanban board is usable on mobile (horizontal scroll or list view) | List view with stage grouping, expand/collapse, and stage-move action replaces drag-and-drop columns |
| RESP-03 | Image upload works from mobile camera and photo library | Add `capture="environment"` to file input for camera access; adjust upload zone layout for mobile |
| RESP-04 | Note entry and transaction logging are frictionless on mobile | Sticky bottom bar for notes; dialog forms already responsive but need touch target review |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Tailwind CSS | v4 (CSS-based) | Responsive styling | Already in project; responsive prefixes are the standard approach |
| React | 19 | Component rendering | Already in project |
| Next.js | 16.1.6 | App framework | Already in project |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| lucide-react | (existing) | Icons | Already used throughout codebase |
| radix-ui | (existing) | Dialog primitives | Already used via shadcn/ui pattern |
| @dnd-kit/react | (existing) | Drag and drop | Desktop kanban only — conditional rendering hides it on mobile |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CSS media queries | `useMediaQuery` hook | Hook enables conditional rendering (e.g., kanban list vs board); CSS alone can't swap component trees |

**Installation:**
```bash
# No new packages needed — all mobile polish uses existing stack
```

## Architecture Patterns

### Pattern 1: useIsMobile Hook
**What:** A custom hook using `window.matchMedia` to detect mobile viewport
**When to use:** When you need to conditionally render entirely different component trees (kanban list vs board)
**Example:**
```typescript
"use client";
import { useState, useEffect } from "react";

export function useIsMobile(breakpoint = 1024) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    setIsMobile(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [breakpoint]);

  return isMobile;
}
```

### Pattern 2: Responsive Stacking with Tailwind
**What:** Use `flex-col lg:flex-row` to stack layouts on mobile
**When to use:** When the same content just needs different layout direction
**Example:**
```typescript
// engagement-detail.tsx — sidebar stacks above main on mobile
<div className="flex flex-col lg:flex-row gap-6">
  <div className="w-full lg:w-80 lg:flex-shrink-0 space-y-6">
    {/* Client info, stage selector */}
  </div>
  <div className="min-w-0 flex-1">
    {/* Notes, images, timeline */}
  </div>
</div>
```

### Pattern 3: Sticky Bottom Bar
**What:** Fixed-position input at viewport bottom for mobile, inline for desktop
**When to use:** Note input on engagement detail mobile view
**Example:**
```typescript
// On mobile: fixed bottom bar; on desktop: inline
<div className="fixed bottom-0 left-0 right-0 z-30 border-t bg-white p-3 lg:static lg:border-t-0 lg:p-0 lg:z-auto">
  <div className="flex gap-2">
    <input className="flex-1 min-h-[44px]" />
    <button className="min-h-[44px] min-w-[44px]">Send</button>
  </div>
</div>
```

### Pattern 4: Mobile List Fallback for Kanban
**What:** Grouped list with expand/collapse sections replacing columns on mobile
**When to use:** Pipeline page on mobile
**Example:**
```typescript
// Conditional rendering based on viewport
const isMobile = useIsMobile();
return isMobile ? <KanbanListView ... /> : <KanbanBoard ... />;
```

### Anti-Patterns to Avoid
- **Hiding content on mobile with `hidden lg:block`:** Don't hide functionality — restructure it for mobile. Users need all the same actions.
- **Using hover states as the only interaction pattern:** Mobile has no hover. All hover-triggered actions need a tap alternative.
- **Small touch targets:** Apple HIG specifies 44x44pt minimum. Buttons under 44px height/width are a mobile usability failure.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Mobile detection | Complex user-agent sniffing | `matchMedia` hook | UA sniffing is unreliable and fragile |
| Responsive layout | Custom JS resize listeners | Tailwind responsive prefixes | CSS handles this natively and performantly |
| Bottom sheet dialogs | Custom bottom sheet component | Radix Dialog with mobile CSS overrides | Already using Radix; just style differently on mobile |

## Common Pitfalls

### Pitfall 1: Viewport Height on Mobile Safari
**What goes wrong:** `100vh` includes the URL bar height on iOS Safari, causing content to extend behind it
**Why it happens:** Mobile Safari's dynamic toolbar changes the visible viewport
**How to avoid:** Use `dvh` (dynamic viewport height) instead of `vh`, or use `h-screen` which Tailwind maps correctly
**Warning signs:** Content cut off at bottom on iOS, scrollbar appearing when it shouldn't

### Pitfall 2: Sticky Positioning + Overflow
**What goes wrong:** `position: sticky` doesn't work inside overflow containers
**Why it happens:** Sticky positioning is relative to the nearest scroll ancestor
**How to avoid:** Use `position: fixed` for the note input bar on mobile (not sticky); the dashboard layout uses `overflow-auto` on main
**Warning signs:** Sticky element scrolls away instead of staying fixed

### Pitfall 3: Touch Event Conflicts with Drag-and-Drop
**What goes wrong:** Touch events for scrolling interfere with drag-and-drop gestures
**Why it happens:** The browser can't distinguish between scroll intent and drag intent
**How to avoid:** Don't use drag-and-drop on mobile at all — use the list view fallback (per locked decision)
**Warning signs:** Users can't scroll the kanban board, or cards move unexpectedly

### Pitfall 4: Keyboard Pushing Content Up
**What goes wrong:** On mobile, the virtual keyboard pushes the entire viewport up, potentially hiding the input being typed into
**Why it happens:** Default mobile browser behavior with `position: fixed` elements
**How to avoid:** Use `visualViewport` API or ensure the sticky note bar repositions when keyboard appears; test on actual mobile devices
**Warning signs:** Input field hidden behind keyboard, or page jumps when keyboard opens

## Code Examples

### Mobile Camera Capture Attribute
```typescript
// Add capture attribute for mobile camera access
<input
  type="file"
  accept="image/*"
  capture="environment"  // Opens rear camera
  multiple
/>
// Note: When capture is set, some browsers won't show "choose from library"
// Solution: Two buttons — one with capture for camera, one without for library
```

### Touch Target Sizing
```typescript
// Minimum 44px touch targets for all interactive elements
<button className="min-h-[44px] min-w-[44px] p-3">
  <Icon className="h-5 w-5" />
</button>

// For inline text buttons, use padding to reach 44px hit area
<button className="py-3 px-4 text-sm">
  Action
</button>
```

### Kanban Stage Move Action (Mobile Alternative to Drag)
```typescript
// Select-based stage mover for mobile list view cards
<Select onValueChange={(stage) => handleStageChange(id, stage)}>
  <SelectTrigger className="h-8 w-auto">
    <SelectValue placeholder="Move to..." />
  </SelectTrigger>
  <SelectContent>
    {PIPELINE_STAGES.map(stage => (
      <SelectItem key={stage} value={stage}>
        {STAGE_LABELS[stage]}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `100vh` for full height | `100dvh` (dynamic viewport height) | 2023+ | Fixes iOS Safari viewport issues |
| Media query JS listeners | `matchMedia` with `addEventListener` | Standard | Cleaner API, no resize listener needed |
| `@media` in CSS | Tailwind responsive prefixes | Established | Consistent with project pattern |

## Open Questions

1. **Dashboard layout padding for mobile sticky bar**
   - What we know: The dashboard layout has `p-6 lg:p-8` padding on the main content area
   - What's unclear: Whether we need to add bottom padding to account for the fixed note input bar on mobile
   - Recommendation: Add `pb-20 lg:pb-0` to engagement detail main content when note bar is present

## Sources

### Primary (HIGH confidence)
- Codebase analysis — sidebar.tsx, kanban-board.tsx, engagement-detail.tsx, upload-zone.tsx, note-input.tsx, dialog.tsx
- Tailwind CSS responsive design — standard responsive prefix pattern already established in project
- Apple HIG 44pt touch targets — well-established guideline

### Secondary (MEDIUM confidence)
- `capture` attribute behavior — varies by browser; two-button approach (camera vs library) is the safe pattern

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new libraries needed, all Tailwind + existing components
- Architecture: HIGH - responsive patterns are well-established, codebase already has partial mobile support
- Pitfalls: HIGH - common mobile web issues are well-documented

**Research date:** 2026-03-05
**Valid until:** 2026-04-05 (stable domain, 30-day validity)
