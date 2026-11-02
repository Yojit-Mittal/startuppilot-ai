import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoggingService } from "@/services/system/logging-service";

export async function getSession() {
  const supabase = await createClient();
  const { data: userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    LoggingService.warn("security", "Session token validation failed", { error: error.message });
    return null;
  }
  return data.user;
}

export async function requireAuth(nextPath = "/") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}
