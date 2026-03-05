import { createClient } from "@/lib/supabase/server";
import type { CaseStudy, CaseStudyWithEngagement } from "@/types/case-studies";

export async function getCaseStudies(): Promise<CaseStudyWithEngagement[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_studies")
    .select("*, engagements(id, client_name)")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as CaseStudyWithEngagement[];
}

export async function getCaseStudy(id: string): Promise<CaseStudy | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_studies")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data as CaseStudy;
}

export async function getCaseStudyWithEngagement(
  id: string
): Promise<CaseStudyWithEngagement | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_studies")
    .select("*, engagements(id, client_name)")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data as CaseStudyWithEngagement;
}
