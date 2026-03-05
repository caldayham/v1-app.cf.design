"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createTransaction, updateTransaction } from "@/lib/financials/actions";
import { CATEGORY_CONFIG } from "@/types/financials";
import type { Transaction } from "@/types/financials";
import type { TransactionCategory } from "@/types/database";

interface TransactionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  engagementId?: string;
  engagements?: { id: string; client_name: string }[];
  transaction?: Transaction;
}

export function TransactionForm({
  open,
  onOpenChange,
  engagementId,
  engagements,
  transaction,
}: TransactionFormProps) {
  const isEdit = !!transaction;
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [selectedEngagement, setSelectedEngagement] = useState<string>(
    transaction?.engagement_id ?? engagementId ?? ""
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    transaction?.category ?? ""
  );

  const today = new Date().toISOString().split("T")[0];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const resolvedEngagementId = engagementId ?? selectedEngagement;
    const description = formData.get("description") as string;
    const amount = parseFloat(formData.get("amount") as string);
    const transactionDate = formData.get("transaction_date") as string;

    if (!resolvedEngagementId || !description || !selectedCategory || !transactionDate) {
      setError("All fields are required");
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      setError("Amount must be a positive number");
      return;
    }

    const data = {
      engagement_id: resolvedEngagementId,
      description,
      amount,
      category: selectedCategory as TransactionCategory,
      transaction_date: transactionDate,
    };

    startTransition(async () => {
      try {
        if (isEdit && transaction) {
          await updateTransaction(transaction.id, data);
        } else {
          await createTransaction(data);
        }
        onOpenChange(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save transaction");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Engagement selector — only shown when not pre-selected */}
          {!engagementId && engagements && (
            <div className="space-y-2">
              <Label>Engagement</Label>
              <Select
                value={selectedEngagement}
                onValueChange={setSelectedEngagement}
              >
                <SelectTrigger className="w-full min-h-[44px]">
                  <SelectValue placeholder="Select engagement" />
                </SelectTrigger>
                <SelectContent>
                  {engagements.map((eng) => (
                    <SelectItem key={eng.id} value={eng.id}>
                      {eng.client_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="transaction_date">Date</Label>
            <Input
              id="transaction_date"
              name="transaction_date"
              type="date"
              defaultValue={transaction?.transaction_date ?? today}
              required
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              name="description"
              type="text"
              placeholder="e.g., Kitchen renovation invoice"
              defaultValue={transaction?.description ?? ""}
              required
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($)</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              defaultValue={transaction?.amount?.toString() ?? ""}
              required
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {(
                  Object.entries(CATEGORY_CONFIG) as [
                    TransactionCategory,
                    (typeof CATEGORY_CONFIG)[TransactionCategory],
                  ][]
                ).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <DialogFooter className="flex-col sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
              {isPending
                ? "Saving..."
                : isEdit
                  ? "Update"
                  : "Add Transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
