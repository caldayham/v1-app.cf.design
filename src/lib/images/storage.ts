import { createClient } from "@/lib/supabase/client";

export async function uploadImageToStorage(
  file: File,
  engagementId: string
): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${engagementId}/${crypto.randomUUID()}.${ext}`;

  const { data, error } = await supabase.storage
    .from("engagement-images")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;
  return data.path;
}

export function getImageUrl(storagePath: string): string {
  const supabase = createClient();
  const { data } = supabase.storage
    .from("engagement-images")
    .getPublicUrl(storagePath);
  return data.publicUrl;
}

export function getThumbnailUrl(storagePath: string): string {
  const supabase = createClient();
  const { data } = supabase.storage
    .from("engagement-images")
    .getPublicUrl(storagePath, {
      transform: {
        width: 300,
        height: 300,
        resize: "cover",
      },
    });
  return data.publicUrl;
}
