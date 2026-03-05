import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateCaseStudyForm } from "@/components/case-studies/create-case-study-dialog";
import { createClient } from "@/lib/supabase/server";

export default async function NewCaseStudyPage() {
  const supabase = await createClient();

  const { data: engagements } = await supabase
    .from("engagements")
    .select("id, client_name")
    .order("client_name");

  return (
    <div className="mx-auto max-w-lg">
      <Link
        href="/case-studies"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Case Studies
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>New Case Study</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateCaseStudyForm engagements={engagements ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}
