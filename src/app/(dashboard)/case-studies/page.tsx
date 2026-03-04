import { Card, CardContent } from "@/components/ui/card";

export default function CaseStudiesPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Case Studies</h1>
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            Block-based editor with versioned content and draft/publish workflow
            coming in Phase 5.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
