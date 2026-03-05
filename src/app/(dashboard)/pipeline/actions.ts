"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/roles";
import { revalidatePath } from "next/cache";
import type { EngagementStage } from "@/types/database";

export async function createEngagement(formData: FormData) {
  const user = await requireAuth();
  const supabase = await createClient();

  const clientName = formData.get("clientName") as string;
  const contactName = formData.get("contactName") as string;
  const projectType = (formData.get("projectType") as string) || null;
  const email = (formData.get("email") as string) || null;
  const phone = (formData.get("phone") as string) || null;

  if (!clientName || !contactName) {
    return { success: false, error: "Client name and contact name are required" };
  }

  const { data: engagement, error: engError } = await supabase
    .from("engagements")
    .insert({
      client_name: clientName,
      project_type: projectType,
      stage: "interest" as EngagementStage,
      created_by: user.id,
    })
    .select()
    .single();

  if (engError || !engagement) {
    return { success: false, error: engError?.message ?? "Failed to create engagement" };
  }

  const { error: contactError } = await supabase.from("contacts").insert({
    engagement_id: engagement.id,
    name: contactName,
    email,
    phone,
  });

  if (contactError) {
    return { success: false, error: contactError.message };
  }

  revalidatePath("/pipeline");
  return { success: true, id: engagement.id };
}

export async function updateEngagementStage(
  id: string,
  newStage: EngagementStage,
  oldStage: EngagementStage
) {
  const user = await requireAuth();
  const supabase = await createClient();

  const { error: updateError } = await supabase
    .from("engagements")
    .update({ stage: newStage, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (updateError) throw updateError;

  // Record stage change event in timeline
  const { error: noteError } = await supabase.from("engagement_notes").insert({
    engagement_id: id,
    content: `Stage changed from ${oldStage} to ${newStage}`,
    type: "stage_change",
    metadata: { old_stage: oldStage, new_stage: newStage },
    created_by: user.id,
  });

  if (noteError) throw noteError;

  revalidatePath("/pipeline");
  revalidatePath(`/pipeline/${id}`);
}

export async function addNote(engagementId: string, content: string) {
  const user = await requireAuth();
  const supabase = await createClient();

  if (!content.trim()) {
    throw new Error("Note content cannot be empty");
  }

  const { error } = await supabase.from("engagement_notes").insert({
    engagement_id: engagementId,
    content: content.trim(),
    type: "note",
    created_by: user.id,
  });

  if (error) throw error;

  revalidatePath(`/pipeline/${engagementId}`);
}

export async function updateContact(
  contactId: string,
  engagementId: string,
  field: string,
  value: string
) {
  await requireAuth();
  const supabase = await createClient();

  const allowedFields = ["name", "email", "phone", "address"];
  if (!allowedFields.includes(field)) {
    throw new Error(`Invalid field: ${field}`);
  }

  const { error } = await supabase
    .from("contacts")
    .update({ [field]: value || null })
    .eq("id", contactId);

  if (error) throw error;

  revalidatePath(`/pipeline/${engagementId}`);
}
