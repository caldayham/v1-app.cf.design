import { notFound } from "next/navigation";
import { getCaseStudyWithEngagement } from "@/lib/case-studies/queries";
import { getEngagementImages } from "@/lib/images/queries";
import { CaseStudyEditor } from "@/components/case-studies/case-study-editor";

interface EditorPageProps {
  params: Promise<{ id: string }>;
}

export default async function CaseStudyEditorPage({ params }: EditorPageProps) {
  const { id } = await params;
  const caseStudy = await getCaseStudyWithEngagement(id);

  if (!caseStudy) {
    notFound();
  }

  const images = await getEngagementImages(caseStudy.engagement_id);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  return (
    <CaseStudyEditor
      caseStudy={caseStudy}
      engagementImages={images}
      supabaseUrl={supabaseUrl}
    />
  );
}
