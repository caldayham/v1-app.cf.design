import { getCurrentUser } from "@/lib/auth/roles";
import { redirect } from "next/navigation";
import { InviteForm } from "./invite-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function SettingsPage() {
  const user = await getCurrentUser();

  // Server-side role check — non-admins cannot access
  if (!user || user.role !== "admin") {
    redirect("/");
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Settings</h1>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Invite Team Member</CardTitle>
            <CardDescription>
              Send an email invite to add a new team member to CF Design Admin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InviteForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
