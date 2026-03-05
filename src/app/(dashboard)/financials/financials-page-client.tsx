"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortfolioTable } from "@/components/financials/portfolio-table";
import { TransactionForm } from "@/components/financials/transaction-form";
import type { PortfolioRow } from "@/types/financials";

interface FinancialsPageClientProps {
  portfolioData: PortfolioRow[];
  engagements: { id: string; client_name: string }[];
}

export function FinancialsPageClient({
  portfolioData,
  engagements,
}: FinancialsPageClientProps) {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Financials</h1>
        <Button onClick={() => setFormOpen(true)} size="sm">
          <Plus className="mr-1.5 h-4 w-4" />
          Add Transaction
        </Button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <PortfolioTable rows={portfolioData} />
      </div>

      <TransactionForm
        open={formOpen}
        onOpenChange={setFormOpen}
        engagements={engagements}
      />
    </div>
  );
}
