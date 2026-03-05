import { createClient } from "@/lib/supabase/server";
import type { Transaction, PLSummary, PortfolioRow } from "@/types/financials";

/**
 * Fetch all transactions for an engagement, ordered by transaction_date DESC.
 */
export async function getTransactions(
  engagementId: string
): Promise<Transaction[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("engagement_id", engagementId)
    .order("transaction_date", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Transaction[];
}

/**
 * Fetch per-engagement P&L summary via SQL RPC.
 * Aggregation happens in PostgreSQL using NUMERIC arithmetic (no JS floating-point).
 */
export async function getEngagementFinancials(
  engagementId: string
): Promise<PLSummary> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_engagement_financials", {
    p_engagement_id: engagementId,
  });
  if (error) throw error;

  // RPC returns an array; we expect exactly one row (the SQL always returns one row due to aggregate)
  const row = Array.isArray(data) ? data[0] : null;

  if (!row) {
    return {
      engagement_id: engagementId,
      total_revenue: 0,
      total_costs: 0,
      margin: 0,
      margin_pct: null,
      transaction_count: 0,
    };
  }

  return {
    engagement_id: row.engagement_id,
    total_revenue: Number(row.total_revenue),
    total_costs: Number(row.total_costs),
    margin: Number(row.margin),
    margin_pct: row.margin_pct != null ? Number(row.margin_pct) : null,
    transaction_count: Number(row.transaction_count),
  };
}

/**
 * Fetch portfolio-level financial summary (all engagements with transactions) via SQL RPC.
 */
export async function getPortfolioFinancials(): Promise<PortfolioRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_portfolio_financials");
  if (error) throw error;

  return (data ?? []).map((row) => ({
    engagement_id: row.engagement_id,
    client_name: row.client_name,
    project_type: row.project_type,
    total_revenue: Number(row.total_revenue),
    total_costs: Number(row.total_costs),
    margin: Number(row.margin),
    margin_pct: row.margin_pct != null ? Number(row.margin_pct) : null,
    transaction_count: Number(row.transaction_count),
  }));
}
