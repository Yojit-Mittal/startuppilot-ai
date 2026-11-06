"use client";

import { usePathname } from "next/navigation";
import { Menu, PanelLeft } from "lucide-react";
import { NotificationMenu } from "@/components/notifications";
import { Breadcrumbs } from "./dashboard-primitives";
import { UserDropdown } from "./user-dropdown";
import type { DashboardUser } from "./types";

const labels: Record<string, string> = { projects: "Projects", organizations: "Organizations", workspaces: "Workspaces", invitations: "Invitations", jobs: "Background Jobs", profile: "Profile", settings: "Settings", account: "Account", help: "Help & support", notifications: "Notifications" };

export function TopNavbar({ user, onMenu, collapsed, onExpand }: { user: DashboardUser; onMenu: () => void; collapsed: boolean; onExpand: () => void }) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean).slice(1);
  const current = segments[0] ? labels[segments[0]] ?? segments[0] : "Overview";
  return <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8"><div className="flex min-w-0 items-center gap-2"><button type="button" onClick={onMenu} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>{collapsed && <button type="button" onClick={onExpand} className="hidden rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:block" aria-label="Expand sidebar"><PanelLeft className="h-4 w-4" /></button>}<div className="hidden min-w-0 sm:block"><Breadcrumbs items={[{ label: current }]} /></div></div><div className="flex items-center gap-1.5 sm:gap-2"><NotificationMenu /><UserDropdown user={user} /></div></header>;
}
