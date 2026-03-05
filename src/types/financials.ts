import type { TransactionCategory } from "./database";

/**
 * Transaction row from the database.
 * Amount is number when fetched via .from() (Supabase PostgREST returns NUMERIC as number for direct table queries).
 */
export type Transaction = {
  id: string;
  engagement_id: string;
  description: string;
  amount: number;
  category: TransactionCategory;
  transaction_date: string;
  created_by: string;
  created_at: string;
};

/**
 * Per-engagement P&L summary returned by get_engagement_financials RPC.
 * All monetary values are numbers (Supabase RPC returns NUMERIC as number).
 */
export type PLSummary = {
  engagement_id: string;
  total_revenue: number;
  total_costs: number;
  margin: number;
  margin_pct: number | null;
  transaction_count: number;
};

/**
 * Portfolio-level financial row returned by get_portfolio_financials RPC.
 * One row per engagement that has at least one transaction.
 */
export type PortfolioRow = PLSummary & {
  client_name: string;
  project_type: string | null;
};

/**
 * Form data for creating or updating a transaction.
 */
export type TransactionFormData = {
  engagement_id: string;
  description: string;
  amount: number;
  category: TransactionCategory;
  transaction_date: string;
};

/**
 * Category configuration for display: labels, revenue/cost type, badge and amount colors.
 */
export const CATEGORY_CONFIG: Record<
  TransactionCategory,
  {
    label: string;
    type: "revenue" | "cost";
    color: string;
    amountColor: string;
  }
> = {
  invoice: {
    label: "Invoice",
    type: "revenue",
    color: "bg-emerald-100 text-emerald-700",
    amountColor: "text-emerald-600",
  },
  material: {
    label: "Material",
    type: "cost",
    color: "bg-amber-100 text-amber-700",
    amountColor: "text-red-600",
  },
  labor: {
    label: "Labor",
    type: "cost",
    color: "bg-blue-100 text-blue-700",
    amountColor: "text-red-600",
  },
  subcontractor: {
    label: "Subcontractor",
    type: "cost",
    color: "bg-purple-100 text-purple-700",
    amountColor: "text-red-600",
  },
};
