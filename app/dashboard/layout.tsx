import { requireAuth } from "@/lib/auth/session";
import { profileFromUser } from "@/types/auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardUser } from "@/components/dashboard/types";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth("/dashboard");
  const profile = profileFromUser(user);
  const dashboardUser: DashboardUser = { id: profile.id, fullName: profile.fullName || "Startup builder", email: user.email ?? "", avatarUrl: profile.avatarUrl };
  return <DashboardShell user={dashboardUser}>{children}</DashboardShell>;
}
