import { getCurrentUser } from "@/lib/auth/roles";
import { Sidebar } from "@/components/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <div className="flex h-screen">
      <Sidebar user={user} />
      <main className="flex-1 overflow-auto bg-[#F5F5F4]">
        <div className="p-6 pl-16 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
