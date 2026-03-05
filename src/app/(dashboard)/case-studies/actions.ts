"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/roles";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { CaseStudyContent } from "@/types/case-studies";
import { triggerRevalidation } from "@/lib/revalidation";

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export async function createCaseStudy(engagementId: string, title: string) {
  const user = await requireAuth();
  const supabase = await createClient();

  const slug = generateSlug(title);
  const defaultContent: CaseStudyContent = { version: 1, blocks: [] };

  const { data, error } = await supabase
    .from("case_studies")
    .insert({
      engagement_id: engagementId,
      title,
      slug,
      content: defaultContent,
      status: "draft",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) throw error;

  revalidatePath("/case-studies");
  redirect(`/case-studies/${data.id}`);
}

export async function saveCaseStudyContent(
  caseStudyId: string,
  content: CaseStudyContent
) {
  await requireAuth();
  const supabase = await createClient();

  const { error } = await supabase
    .from("case_studies")
    .update({ content })
    .eq("id", caseStudyId);

  if (error) throw error;

  revalidatePath("/case-studies");
  return { success: true as const };
}

export async function updateCaseStudyTitle(
  caseStudyId: string,
  title: string
) {
  await requireAuth();
  const supabase = await createClient();

  const slug = generateSlug(title);

  const { error } = await supabase
    .from("case_studies")
    .update({ title, slug })
    .eq("id", caseStudyId);

  if (error) throw error;

  revalidatePath("/case-studies");
  return { success: true as const };
}

export async function deleteCaseStudy(caseStudyId: string) {
  await requireAuth();
  const supabase = await createClient();

  const { error } = await supabase
    .from("case_studies")
    .delete()
    .eq("id", caseStudyId);

  if (error) throw error;

  revalidatePath("/case-studies");
  redirect("/case-studies");
}

export async function publishCaseStudy(caseStudyId: string) {
  await requireAuth();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("case_studies")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
    })
    .eq("id", caseStudyId)
    .select("slug")
    .single();

  if (error) throw error;

  const slug = data.slug ?? "";
  const revalidated = slug
    ? await triggerRevalidation(slug)
    : { success: false };

  revalidatePath("/case-studies");
  return { success: true as const, slug, revalidated: revalidated.success };
}

export async function unpublishCaseStudy(caseStudyId: string) {
  await requireAuth();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("case_studies")
    .update({
      status: "draft",
      published_at: null,
    })
    .eq("id", caseStudyId)
    .select("slug")
    .single();

  if (error) throw error;

  const slug = data.slug ?? "";
  const revalidated = slug
    ? await triggerRevalidation(slug)
    : { success: false };

  revalidatePath("/case-studies");
  return { success: true as const, slug, revalidated: revalidated.success };
}
