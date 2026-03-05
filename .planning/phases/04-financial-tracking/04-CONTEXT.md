# Phase 4: Financial Tracking - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Admin can log every financial transaction for a project and immediately see whether that project is profitable. Includes per-project transaction logging, per-project P&L summary, and a portfolio-level financials overview. Business intelligence dashboards and charts are v2 (BINT-01, BINT-02).

</domain>

<decisions>
## Implementation Decisions

### Transaction Entry
- Dialog/modal form triggered by "Add Transaction" button
- Available from both engagement detail page AND standalone financials page
- Fixed 4 categories: invoice, material, labor, subcontractor (no custom categories)
- Amount always entered as positive number — category determines revenue vs cost
- Required fields: date, description, amount, category (engagement pre-selected when entering from detail page)

### P&L Display
- Per-project P&L: 3 summary cards (Total Revenue, Total Costs, Margin) at top + category breakdown table below
- Margin shown as both dollar amount and percentage (e.g., "$12,500 (35%)")
- Margin card color-coded: green when profitable, red when at a loss
- Portfolio overview on financials page: sortable table with rows per engagement showing revenue, costs, margin, profit/loss indicator

### Transaction List
- Default sort: newest transaction date first
- Admin can edit any field or delete transactions (full flexibility)
- Filtering: by category and/or date range
- Visual: colored category badges (pill/tag per type) + green amount text for revenue, red for costs

### Revenue vs Cost Mapping
- Invoice = revenue; material, labor, subcontractor = cost
- Fixed mapping derived from category — no separate revenue/cost toggle needed
- Amount stored as positive; sign determined by category at display/calculation time

### Claude's Discretion
- Precise decimal arithmetic approach (likely string-based or integer cents)
- Table component design and pagination thresholds
- Empty state design for engagements with no transactions
- Form validation patterns and error handling
- Loading states and optimistic updates

</decisions>

<specifics>
## Specific Ideas

- Green/red color coding is a consistent visual language: revenue amounts green, cost amounts red, margin card colored by profitability
- Category badges as colored pills for quick scanning (invoice badge distinct from material/labor/subcontractor)
- Portfolio table should be sortable by any column for quick comparisons

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `Card` component (src/components/ui/card.tsx): Use for P&L summary cards (Revenue, Costs, Margin)
- `Dialog` component (src/components/ui/dialog.tsx): Use for transaction entry modal
- `Input`, `Select`, `Label`, `Button`, `Textarea` components: Form primitives for transaction entry
- `TransactionCategory` type (src/types/database.ts): Already defined as "invoice" | "material" | "labor" | "subcontractor"
- `transactions` table schema: id, engagement_id, description, amount, category, transaction_date, created_by, created_at

### Established Patterns
- Admin-only role check: `getCurrentUser()` with `user.role !== "admin"` redirect (see financials/page.tsx)
- Sidebar navigation: Financials link already exists with `adminOnly: true` and DollarSign icon
- Supabase client for data fetching with typed Database schema
- Dark sidebar + light content area layout

### Integration Points
- Financials page placeholder exists at `src/app/(dashboard)/financials/page.tsx` — replace with real implementation
- Engagement detail page (Phase 2) will need a financial tab/section for per-project transactions
- Activity timeline (Phase 2) may show transaction events — transactions table already has created_at for timeline integration
- Sidebar nav already routes to `/financials`

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 04-financial-tracking*
*Context gathered: 2026-03-05*
