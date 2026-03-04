import { createClient } from "@/lib/supabase/server";

export type UserRole = "admin" | "team_member";

export interface UserProfile {
  id: string;
  role: UserRole;
  full_name: string | null;
  email: string;
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("id, role, full_name, email")
    .eq("auth_id", user.id)
    .single();

  return profile as UserProfile | null;
}

export async function requireRole(role: UserRole): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user || user.role !== role) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function requireAuth(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthenticated");
  }
  return user;
}
