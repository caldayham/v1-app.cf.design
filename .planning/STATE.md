# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-04)

**Core value:** Effortless project capture so that when a project completes, the case study and financials are already there
**Current focus:** Phase 1 — Foundation

## Current Position

Phase: 1 of 7 (Foundation)
Plan: 0 of TBD in current phase
Status: Ready to plan
Last activity: 2026-03-04 — Roadmap created

Progress: [░░░░░░░░░░] 0%

## Performance Metrics

**Velocity:**
- Total plans completed: 0
- Average duration: —
- Total execution time: 0 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| - | - | - | - |

**Recent Trend:**
- Last 5 plans: —
- Trend: —

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Foundation: Use `getUser()` / `getClaims()` — never `getSession()` — as the project auth standard from day one
- Foundation: Write RLS policies in the same migration as table creation; test with SDK not SQL editor
- Images: Use presign Route Handler + client-direct-to-Storage upload; never route images through Server Actions
- Financials: All monetary columns must be `NUMERIC(12,2)`; aggregate in SQL, never JavaScript

### Pending Todos

None yet.

### Blockers/Concerns

- Phase 5 (Case Study Builder): BlockNote 0.47.x + React 19 peer dep conflict is a known risk. Verify on first install before committing to BlockNote; fallback is bare Tiptap.
- Phase 6 (Publishing): Requires cf.design public site to have `/api/revalidate` Route Handler deployed with shared secret. Cross-codebase dependency — coordinate before starting Phase 6.

## Session Continuity

Last session: 2026-03-04
Stopped at: Roadmap created, STATE.md initialized. Ready to run /gsd:plan-phase 1.
Resume file: None
