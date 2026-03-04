import { Card, CardContent } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Settings</h1>
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            Team management and application settings.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
