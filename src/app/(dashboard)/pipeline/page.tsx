import { Card, CardContent } from "@/components/ui/card";

export default function PipelinePage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Pipeline</h1>
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            Kanban board with drag-and-drop engagement tracking coming in Phase
            2.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
