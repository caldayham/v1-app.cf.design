import Link from "next/link";
import { FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { CaseStudyWithEngagement } from "@/types/case-studies";

interface CaseStudyCardProps {
  caseStudy: CaseStudyWithEngagement;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function CaseStudyCard({ caseStudy }: CaseStudyCardProps) {
  const blockCount = caseStudy.content?.blocks?.length ?? 0;

  return (
    <Link href={`/case-studies/${caseStudy.id}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardContent className="pt-4">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 flex-shrink-0 text-gray-400" />
              <h3 className="truncate text-lg font-semibold">
                {caseStudy.title}
              </h3>
            </div>
            <span
              className={`flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                caseStudy.status === "published"
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {caseStudy.status === "published" ? "Published" : "Draft"}
            </span>
          </div>
          <p className="mb-1 text-sm text-muted-foreground">
            For: {caseStudy.engagements.client_name}
          </p>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{blockCount} block{blockCount !== 1 ? "s" : ""}</span>
            <span>
              {caseStudy.status === "published" && caseStudy.published_at
                ? `Published ${new Date(caseStudy.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                : `Edited ${formatDate(caseStudy.updated_at)}`}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
