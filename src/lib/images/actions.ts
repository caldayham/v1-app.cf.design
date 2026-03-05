"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/roles";
import { revalidatePath } from "next/cache";
import type { ImageTag } from "@/types/images";

export async function insertImageRecords(
  engagementId: string,
  images: { storage_path: string; filename: string; tags: ImageTag[]; taken_at?: string | null }[]
) {
  const user = await requireAuth();
  const supabase = await createClient();

  const records = images.map((img) => ({
    engagement_id: engagementId,
    storage_path: img.storage_path,
    filename: img.filename,
    tags: img.tags,
    uploaded_by: user.id,
    ...(img.taken_at != null ? { taken_at: img.taken_at } : {}),
  }));

  const { error } = await supabase.from("engagement_images").insert(records);

  if (error) throw error;

  revalidatePath(`/pipeline/${engagementId}`);
  revalidatePath("/images");
}

export async function deleteImages(
  imageIds: string[],
  engagementId: string
) {
  await requireAuth();
  const supabase = await createClient();

  // Get storage paths before deleting records
  const { data: images } = await supabase
    .from("engagement_images")
    .select("storage_path")
    .in("id", imageIds);

  // Delete from storage
  if (images?.length) {
    await supabase.storage
      .from("engagement-images")
      .remove(images.map((i) => i.storage_path));
  }

  // Delete records
  const { error } = await supabase
    .from("engagement_images")
    .delete()
    .in("id", imageIds);

  if (error) throw error;

  revalidatePath(`/pipeline/${engagementId}`);
  revalidatePath("/images");
}

export async function updateImageTags(
  imageIds: string[],
  tags: ImageTag[],
  engagementId: string
) {
  await requireAuth();
  const supabase = await createClient();

  const { error } = await supabase
    .from("engagement_images")
    .update({ tags })
    .in("id", imageIds);

  if (error) throw error;

  revalidatePath(`/pipeline/${engagementId}`);
}
