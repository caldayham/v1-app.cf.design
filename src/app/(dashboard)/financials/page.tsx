import { Card, CardContent } from "@/components/ui/card";

export default function FinancialsPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Financials</h1>
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            Per-project financial tracking and P&amp;L summary coming in Phase
            4.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
