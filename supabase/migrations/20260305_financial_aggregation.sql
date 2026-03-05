-- Financial aggregation functions for Phase 4: Financial Tracking
-- Uses NUMERIC arithmetic for precise decimal P&L computation (FINC-04)

-- ============================================================
-- 1. Per-engagement financial summary
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_engagement_financials(p_engagement_id UUID)
RETURNS TABLE (
  engagement_id UUID,
  total_revenue NUMERIC(12,2),
  total_costs NUMERIC(12,2),
  margin NUMERIC(12,2),
  margin_pct NUMERIC(5,1),
  transaction_count INTEGER
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT
    p_engagement_id AS engagement_id,
    COALESCE(SUM(CASE WHEN category = 'invoice' THEN amount ELSE 0 END), 0.00) AS total_revenue,
    COALESCE(SUM(CASE WHEN category IN ('material', 'labor', 'subcontractor') THEN amount ELSE 0 END), 0.00) AS total_costs,
    COALESCE(SUM(CASE WHEN category = 'invoice' THEN amount ELSE 0 END), 0.00)
      - COALESCE(SUM(CASE WHEN category IN ('material', 'labor', 'subcontractor') THEN amount ELSE 0 END), 0.00) AS margin,
    ROUND(
      (COALESCE(SUM(CASE WHEN category = 'invoice' THEN amount ELSE 0 END), 0.00)
        - COALESCE(SUM(CASE WHEN category IN ('material', 'labor', 'subcontractor') THEN amount ELSE 0 END), 0.00))
      / NULLIF(COALESCE(SUM(CASE WHEN category = 'invoice' THEN amount ELSE 0 END), 0.00), 0)
      * 100,
      1
    ) AS margin_pct,
    COUNT(*)::INTEGER AS transaction_count
  FROM public.transactions
  WHERE transactions.engagement_id = p_engagement_id;
$$;

-- ============================================================
-- 2. Portfolio-level financial summary (all engagements)
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_portfolio_financials()
RETURNS TABLE (
  engagement_id UUID,
  client_name TEXT,
  project_type TEXT,
  total_revenue NUMERIC(12,2),
  total_costs NUMERIC(12,2),
  margin NUMERIC(12,2),
  margin_pct NUMERIC(5,1),
  transaction_count INTEGER
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT
    e.id AS engagement_id,
    e.client_name,
    e.project_type,
    COALESCE(SUM(CASE WHEN t.category = 'invoice' THEN t.amount ELSE 0 END), 0.00) AS total_revenue,
    COALESCE(SUM(CASE WHEN t.category IN ('material', 'labor', 'subcontractor') THEN t.amount ELSE 0 END), 0.00) AS total_costs,
    COALESCE(SUM(CASE WHEN t.category = 'invoice' THEN t.amount ELSE 0 END), 0.00)
      - COALESCE(SUM(CASE WHEN t.category IN ('material', 'labor', 'subcontractor') THEN t.amount ELSE 0 END), 0.00) AS margin,
    ROUND(
      (COALESCE(SUM(CASE WHEN t.category = 'invoice' THEN t.amount ELSE 0 END), 0.00)
        - COALESCE(SUM(CASE WHEN t.category IN ('material', 'labor', 'subcontractor') THEN t.amount ELSE 0 END), 0.00))
      / NULLIF(COALESCE(SUM(CASE WHEN t.category = 'invoice' THEN t.amount ELSE 0 END), 0.00), 0)
      * 100,
      1
    ) AS margin_pct,
    COUNT(t.id)::INTEGER AS transaction_count
  FROM public.engagements e
  INNER JOIN public.transactions t ON t.engagement_id = e.id
  GROUP BY e.id, e.client_name, e.project_type
  ORDER BY e.client_name;
$$;
