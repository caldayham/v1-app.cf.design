import { createClient } from "@/lib/supabase/server";
import type { EngagementImage, ImageTag } from "@/types/images";

export async function getEngagementImages(
  engagementId: string,
  tags?: ImageTag[]
): Promise<EngagementImage[]> {
  const supabase = await createClient();
  let query = supabase
    .from("engagement_images")
    .select("*")
    .eq("engagement_id", engagementId);

  if (tags && tags.length > 0) {
    query = query.overlaps("tags", tags);
  }

  const { data, error } = await query
    .order("taken_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as EngagementImage[];
}

export async function getRecentImages(
  limit = 20
): Promise<(EngagementImage & { client_name: string })[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("engagement_images")
    .select("*, engagements(client_name)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []).map((row: Record<string, unknown>) => {
    const engagements = row.engagements as { client_name: string } | null;
    return {
      ...(row as unknown as EngagementImage),
      client_name: engagements?.client_name ?? "Unknown",
    };
  }) as (EngagementImage & { client_name: string })[];
}

export async function getImageCount(engagementId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("engagement_images")
    .select("*", { count: "exact", head: true })
    .eq("engagement_id", engagementId);

  if (error) throw error;
  return count ?? 0;
}
