import Link from "next/link";
import { Plus, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CaseStudyCard } from "@/components/case-studies/case-study-card";
import { getCaseStudies } from "@/lib/case-studies/queries";

export default async function CaseStudiesPage() {
  const caseStudies = await getCaseStudies();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Case Studies</h1>
        <Button asChild>
          <Link href="/case-studies/new">
            <Plus className="mr-1.5 h-4 w-4" />
            New Case Study
          </Link>
        </Button>
      </div>

      {caseStudies.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <FileText className="h-10 w-10 text-gray-300" />
            <p className="text-muted-foreground">
              No case studies yet. Create one to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {caseStudies.map((cs) => (
            <CaseStudyCard key={cs.id} caseStudy={cs} />
          ))}
        </div>
      )}
    </div>
  );
}
