"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLSummaryCards } from "./pl-summary";
import { TransactionList } from "./transaction-list";
import { TransactionForm } from "./transaction-form";
import type { Transaction, PLSummary } from "@/types/financials";

interface EngagementFinancialsSectionProps {
  engagementId: string;
  transactions: Transaction[];
  financials: PLSummary;
  userRole: string;
}

export function EngagementFinancialsSection({
  engagementId,
  transactions,
  financials,
  userRole,
}: EngagementFinancialsSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const isAdmin = userRole === "admin";

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500">
          Financials
        </h3>
        {isAdmin && (
          <Button
            onClick={() => setFormOpen(true)}
            size="sm"
            variant="outline"
            className="h-7 min-h-[44px] text-xs sm:min-h-0"
          >
            <Plus className="mr-1 h-3 w-3" />
            Add Transaction
          </Button>
        )}
      </div>

      <PLSummaryCards financials={financials} />

      <div className="mt-6">
        <TransactionList
          transactions={transactions}
          engagementId={engagementId}
          userRole={userRole}
        />
      </div>

      {isAdmin && (
        <TransactionForm
          open={formOpen}
          onOpenChange={setFormOpen}
          engagementId={engagementId}
        />
      )}
    </div>
  );
}
