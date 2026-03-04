"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";
import type { UserProfile } from "@/lib/auth/roles";

interface UserNavProps {
  user: UserProfile | null;
}

export function UserNav({ user }: UserNavProps) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (!user) return null;

  return (
    <div className="border-t border-white/10 px-3 py-3">
      <div className="mb-2 px-3">
        <p className="text-sm font-medium text-white truncate">
          {user.full_name || user.email}
        </p>
        <p className="text-xs text-gray-400 capitalize">{user.role.replace("_", " ")}</p>
      </div>
      <button
        onClick={handleSignOut}
        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );
}
