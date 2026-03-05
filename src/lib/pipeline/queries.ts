import { createClient } from "@/lib/supabase/server";
import type { EngagementWithContact, TimelineEvent } from "@/types/pipeline";

export async function getEngagementsWithContacts(): Promise<
  EngagementWithContact[]
> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("engagements")
    .select("*, contacts(*)")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as EngagementWithContact[];
}

export async function getEngagementById(
  id: string
): Promise<EngagementWithContact> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("engagements")
    .select("*, contacts(*)")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as EngagementWithContact;
}

export async function getTimelineEvents(
  engagementId: string
): Promise<TimelineEvent[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("engagement_notes")
    .select("*")
    .eq("engagement_id", engagementId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as TimelineEvent[];
}
