# Phase 4: Financial Tracking - Research

**Researched:** 2026-03-05
**Status:** Complete

## Stack & Patterns

### Existing Infrastructure (HIGH confidence)
- **Database:** `transactions` table already exists with `NUMERIC(12,2)` amount column, `category` CHECK constraint for invoice/material/labor/subcontractor, `transaction_date DATE`, `engagement_id` FK, `created_by` FK
- **RLS:** Admin-only INSERT/UPDATE/DELETE policies already in place; all authenticated can SELECT
- **TypeScript types:** `TransactionCategory` type and full `transactions` table types defined in `src/types/database.ts`
- **Financials page:** Placeholder exists at `src/app/(dashboard)/financials/page.tsx` with admin role check and redirect pattern
- **Sidebar nav:** `/financials` route already wired with DollarSign icon and `adminOnly: true`
- **UI components:** Dialog, Card, Input, Select, Label, Button, Textarea all available from `src/components/ui/`
- **Supabase client pattern:** `createClient()` from `@/lib/supabase/server.ts`, typed with `Database` generic

### Engagement Detail Integration (HIGH confidence)
- Engagement detail at `src/app/(dashboard)/pipeline/[id]/page.tsx` fetches engagement, events, images in parallel
- `EngagementDetail` component uses left sidebar + main content layout with sections for contact, stage, stage history, images
- Pattern for adding a new section: add data fetch in page.tsx parallel Promise.all, pass as prop to EngagementDetail
- Server Actions pattern: `"use server"` functions with `requireAuth()` / `requireRole("admin")`, Supabase insert, `revalidatePath()`

### Data Fetching Pattern (HIGH confidence)
- Query files live in `src/lib/{domain}/queries.ts` (e.g., `src/lib/pipeline/queries.ts`, `src/lib/images/queries.ts`)
- Server Actions live in `src/lib/{domain}/actions.ts` (e.g., `src/lib/images/actions.ts`)
- All use `createClient()` → typed Supabase queries → throw on error

## Precise Decimal Arithmetic (HIGH confidence)

### Problem
- Supabase `NUMERIC(12,2)` returns values as JavaScript `number` type via PostgREST
- JavaScript floating-point can introduce drift in client-side summation (e.g., 0.1 + 0.2 = 0.30000000000000004)
- FINC-04 requires no visible floating-point drift in totals

### Recommended Approach
1. **Aggregate in SQL, not JavaScript** — The STATE.md decision already mandates this: "All monetary columns must be NUMERIC(12,2); aggregate in SQL, never JavaScript"
2. **SQL aggregation function** — Use `SUM(amount)` in a Supabase RPC or raw SQL view. PostgreSQL NUMERIC arithmetic is exact
3. **Display formatting** — Use `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })` for display. This handles formatting only, not arithmetic
4. **Individual amounts** — Individual transaction amounts from NUMERIC(12,2) are safe as JS numbers since they have at most 2 decimal places. The risk is only in summing many values client-side

### Implementation Options for Aggregation
- **Option A: Supabase RPC** — Create a PostgreSQL function that returns revenue, costs, margin per engagement. Call via `supabase.rpc('get_engagement_financials', { engagement_id })`
- **Option B: Database View** — Create a view `engagement_financials` that aggregates per-engagement. Query via standard Supabase select
- **Recommended: Option A (RPC)** — More flexible for portfolio-level queries, can parameterize, and avoids needing to expose views through Supabase schema. Single migration adds the function

### Revenue vs Cost Mapping
- CONTEXT.md locks: invoice = revenue; material/labor/subcontractor = cost
- SQL pattern: `SUM(CASE WHEN category = 'invoice' THEN amount ELSE 0 END) AS total_revenue`
- Margin = revenue - costs; margin_pct = (margin / revenue) * 100 (handle division by zero)

## Component Architecture (MEDIUM confidence)

### Transaction Form (Dialog)
- Reuse existing `Dialog` component from `src/components/ui/dialog.tsx`
- Fields: engagement (Select, pre-selected from detail page), date (Input type="date"), description (Input), amount (Input type="number" with step="0.01"), category (Select with 4 fixed options)
- Validation: all fields required, amount > 0, date not in future (optional)
- On submit: Server Action → insert to transactions → revalidatePath

### Transaction List
- Table component (new, or use HTML table with Tailwind styling)
- Columns: Date, Description, Category, Amount
- Category badges: colored pills (invoice=green, material=amber, labor=blue, subcontractor=purple)
- Amount text: green for revenue (invoice), red for costs (material/labor/subcontractor)
- Sort: newest first by default
- Filter: by category (multi-select or pill toggles), date range (optional)
- Edit: inline or dialog-based edit per row
- Delete: confirmation dialog before delete

### P&L Summary Cards
- 3 cards using existing `Card` component: Total Revenue, Total Costs, Margin
- Margin card: green background when positive, red when negative
- Margin shows both dollar and percentage: "$12,500 (35%)"
- Data from SQL aggregation (RPC)

### Portfolio Overview (Financials Page)
- Sortable table with columns: Client/Engagement, Revenue, Costs, Margin, Margin %, Status indicator
- Rows = all engagements with at least one transaction (or all engagements, with $0 defaults)
- Sortable by clicking column headers (client-side sort is fine for <100 engagements)
- Green/red indicator for profitable/loss

## Files to Create/Modify

### New Files
- `src/lib/financials/queries.ts` — getTransactions, getEngagementFinancials, getPortfolioFinancials
- `src/lib/financials/actions.ts` — createTransaction, updateTransaction, deleteTransaction
- `src/components/financials/transaction-form.tsx` — Dialog form for add/edit
- `src/components/financials/transaction-list.tsx` — Table with filtering, edit, delete
- `src/components/financials/pl-summary.tsx` — 3 summary cards
- `src/components/financials/portfolio-table.tsx` — Sortable portfolio overview
- `src/components/financials/engagement-financials-section.tsx` — Section for engagement detail page
- `supabase/migrations/XXXXXX_financial_aggregation.sql` — RPC function for aggregation

### Modified Files
- `src/app/(dashboard)/financials/page.tsx` — Replace placeholder with real implementation
- `src/app/(dashboard)/pipeline/[id]/page.tsx` — Add transaction data fetch
- `src/components/pipeline/engagement-detail.tsx` — Add financials section
- `src/types/database.ts` — Add RPC return types if needed

## Pitfalls & Risks

1. **Floating-point display** (HIGH risk) — Must not sum amounts in JavaScript. Always use SQL aggregation. Even `toFixed(2)` on a float sum can show wrong values for large datasets
2. **RLS on RPC functions** (MEDIUM risk) — Supabase RPC functions with `SECURITY DEFINER` bypass RLS. Use `SECURITY INVOKER` or add explicit role checks in the function
3. **Optimistic updates for transactions** (LOW risk) — Deleting/editing transactions should revalidate P&L totals. Consider whether optimistic updates for the list are worth the complexity vs. simple revalidation
4. **Empty states** (LOW risk) — Engagements with no transactions need graceful empty states on both the engagement detail and financials pages
5. **Amount input precision** (LOW risk) — HTML number input with step="0.01" handles cents. Validate server-side that amount has at most 2 decimal places

## RESEARCH COMPLETE
