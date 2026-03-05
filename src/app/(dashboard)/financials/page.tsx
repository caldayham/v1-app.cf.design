import { getCurrentUser } from "@/lib/auth/roles";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPortfolioFinancials } from "@/lib/financials/queries";
import { FinancialsPageClient } from "./financials-page-client";

export default async function FinancialsPage() {
  const user = await getCurrentUser();

  // Server-side role check — non-admins cannot access
  if (!user || user.role !== "admin") {
    redirect("/");
  }

  const supabase = await createClient();

  const [portfolioData, engagementsResult] = await Promise.all([
    getPortfolioFinancials(),
    supabase
      .from("engagements")
      .select("id, client_name")
      .order("client_name"),
  ]);

  const engagements = (engagementsResult.data ?? []) as {
    id: string;
    client_name: string;
  }[];

  return (
    <FinancialsPageClient
      portfolioData={portfolioData}
      engagements={engagements}
    />
  );
}
