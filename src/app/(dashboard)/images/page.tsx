import { Card, CardContent } from "@/components/ui/card";

export default function ImagesPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Images</h1>
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            Bulk photo upload, tagging, and virtualized gallery coming in Phase
            3.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
