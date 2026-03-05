import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCaseStudyWithEngagement } from "@/lib/case-studies/queries";
import { CaseStudyPreview } from "@/components/case-studies/case-study-preview";

interface PreviewPageProps {
  params: Promise<{ id: string }>;
}

export default async function CaseStudyPreviewPage({
  params,
}: PreviewPageProps) {
  const { id } = await params;
  const caseStudy = await getCaseStudyWithEngagement(id);

  if (!caseStudy) {
    notFound();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  return (
    <div>
      {/* Top bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-2">
        <Link
          href={`/case-studies/${id}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to editor
        </Link>
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
          Preview
        </span>
      </div>

      {/* Preview content */}
      <CaseStudyPreview
        title={caseStudy.title}
        blocks={caseStudy.content.blocks}
        supabaseUrl={supabaseUrl}
      />
    </div>
  );
}
