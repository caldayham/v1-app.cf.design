"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TransactionForm } from "./transaction-form";
import { deleteTransaction } from "@/lib/financials/actions";
import { CATEGORY_CONFIG } from "@/types/financials";
import type { Transaction } from "@/types/financials";
import type { TransactionCategory } from "@/types/database";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

interface TransactionListProps {
  transactions: Transaction[];
  engagementId: string;
  userRole?: string;
}

export function TransactionList({
  transactions,
  engagementId,
  userRole,
}: TransactionListProps) {
  const [categoryFilter, setCategoryFilter] = useState<TransactionCategory | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isPending, startTransition] = useTransition();

  const isAdmin = userRole === "admin";

  const filteredTransactions = categoryFilter
    ? transactions.filter((t) => t.category === categoryFilter)
    : transactions;

  function handleCategoryFilter(category: TransactionCategory) {
    setCategoryFilter((prev) => (prev === category ? null : category));
  }

  function handleDelete(transaction: Transaction) {
    if (!confirm(`Delete this ${CATEGORY_CONFIG[transaction.category].label.toLowerCase()} transaction?`)) {
      return;
    }
    startTransition(async () => {
      await deleteTransaction(transaction.id, engagementId);
    });
  }

  if (transactions.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-400">
        No transactions yet
      </p>
    );
  }

  return (
    <div>
      {/* Category filter pills */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.entries(CATEGORY_CONFIG) as [TransactionCategory, (typeof CATEGORY_CONFIG)[TransactionCategory]][]).map(
          ([key, config]) => (
            <button
              key={key}
              onClick={() => handleCategoryFilter(key)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                categoryFilter === key
                  ? config.color
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {config.label}
            </button>
          )
        )}
        {categoryFilter && (
          <button
            onClick={() => setCategoryFilter(null)}
            className="rounded-full px-3 py-1 text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            Clear
          </button>
        )}
      </div>

      {/* Transaction table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
              <th className="pb-2 pr-4">Date</th>
              <th className="pb-2 pr-4">Description</th>
              <th className="pb-2 pr-4">Category</th>
              <th className="pb-2 pr-4 text-right">Amount</th>
              {isAdmin && <th className="pb-2 w-20"></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredTransactions.map((transaction) => {
              const config = CATEGORY_CONFIG[transaction.category];
              return (
                <tr key={transaction.id} className="group">
                  <td className="py-3 pr-4 text-gray-600">
                    {dateFormatter.format(new Date(transaction.transaction_date + "T00:00:00"))}
                  </td>
                  <td className="py-3 pr-4 text-gray-900">
                    {transaction.description}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}
                    >
                      {config.label}
                    </span>
                  </td>
                  <td className={`py-3 pr-4 text-right font-medium ${config.amountColor}`}>
                    {currencyFormatter.format(transaction.amount)}
                  </td>
                  {isAdmin && (
                    <td className="py-3">
                      <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setEditingTransaction(transaction)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                          onClick={() => handleDelete(transaction)}
                          disabled={isPending}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit dialog */}
      {editingTransaction && (
        <TransactionForm
          open={!!editingTransaction}
          onOpenChange={(open) => {
            if (!open) setEditingTransaction(null);
          }}
          engagementId={engagementId}
          transaction={editingTransaction}
        />
      )}
    </div>
  );
}
