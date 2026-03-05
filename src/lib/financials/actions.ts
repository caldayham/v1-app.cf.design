"use server";

import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/roles";
import { revalidatePath } from "next/cache";
import type { TransactionFormData } from "@/types/financials";

/**
 * Create a new transaction. Admin only.
 */
export async function createTransaction(data: TransactionFormData) {
  const user = await requireRole("admin");
  const supabase = await createClient();

  // Validate amount has at most 2 decimal places
  const amountStr = data.amount.toString();
  const decimalIndex = amountStr.indexOf(".");
  if (decimalIndex !== -1 && amountStr.length - decimalIndex - 1 > 2) {
    throw new Error("Amount must have at most 2 decimal places");
  }
  if (data.amount <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  const { error } = await supabase.from("transactions").insert({
    engagement_id: data.engagement_id,
    description: data.description,
    amount: data.amount,
    category: data.category,
    transaction_date: data.transaction_date,
    created_by: user.id,
  });

  if (error) throw error;

  revalidatePath("/financials");
  revalidatePath(`/pipeline/${data.engagement_id}`);
}

/**
 * Update an existing transaction. Admin only.
 */
export async function updateTransaction(
  id: string,
  data: Partial<TransactionFormData>
) {
  await requireRole("admin");
  const supabase = await createClient();

  // Validate amount if provided
  if (data.amount !== undefined) {
    const amountStr = data.amount.toString();
    const decimalIndex = amountStr.indexOf(".");
    if (decimalIndex !== -1 && amountStr.length - decimalIndex - 1 > 2) {
      throw new Error("Amount must have at most 2 decimal places");
    }
    if (data.amount <= 0) {
      throw new Error("Amount must be greater than zero");
    }
  }

  // Build update object, excluding engagement_id from the update fields
  const updateFields: Record<string, unknown> = {};
  if (data.description !== undefined) updateFields.description = data.description;
  if (data.amount !== undefined) updateFields.amount = data.amount;
  if (data.category !== undefined) updateFields.category = data.category;
  if (data.transaction_date !== undefined)
    updateFields.transaction_date = data.transaction_date;

  const { error } = await supabase
    .from("transactions")
    .update(updateFields)
    .eq("id", id);

  if (error) throw error;

  // Revalidate paths — need engagement_id for the detail page path
  if (data.engagement_id) {
    revalidatePath(`/pipeline/${data.engagement_id}`);
  }
  revalidatePath("/financials");
}

/**
 * Delete a transaction. Admin only.
 */
export async function deleteTransaction(id: string, engagementId: string) {
  await requireRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.from("transactions").delete().eq("id", id);

  if (error) throw error;

  revalidatePath("/financials");
  revalidatePath(`/pipeline/${engagementId}`);
}
