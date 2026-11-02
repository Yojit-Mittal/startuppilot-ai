"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, PanelLeft, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationBadge } from "@/components/notifications";
import { Breadcrumbs, SearchBar } from "./dashboard-primitives";
import { UserDropdown } from "./user-dropdown";
import type { DashboardUser } from "./types";

const labels: Record<string, string> = { projects: "Projects", organizations: "Organizations", workspaces: "Workspaces", invitations: "Invitations", jobs: "Background Jobs", profile: "Profile", settings: "Settings", account: "Account", help: "Help & support", notifications: "Notifications" };

export function TopNavbar({ user, onMenu, collapsed, onExpand }: { user: DashboardUser; onMenu: () => void; collapsed: boolean; onExpand: () => void }) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean).slice(1);
  const current = segments[0] ? labels[segments[0]] ?? segments[0] : "Overview";
  return <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8"><div className="flex min-w-0 items-center gap-2"><button type="button" onClick={onMenu} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>{collapsed && <button type="button" onClick={onExpand} className="hidden rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:block" aria-label="Expand sidebar"><PanelLeft className="h-4 w-4" /></button>}<div className="hidden min-w-0 sm:block"><Breadcrumbs items={[{ label: current }]} /></div></div><div className="flex items-center gap-1.5 sm:gap-2"><SearchBar placeholder="Search workspace" className="hidden w-52 md:block lg:w-64" /><button type="button" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden" aria-label="Search"><Search className="h-[18px] w-[18px]" /></button><Button type="button" size="sm" disabled className="hidden gap-1.5 sm:inline-flex"><Plus className="h-3.5 w-3.5" />Quick action</Button><Button asChild variant="ghost" size="icon" className="relative"><Link href="/dashboard/notifications" aria-label="View notifications"><Bell className="h-[18px] w-[18px]" /><NotificationBadge /></Link></Button><UserDropdown user={user} /></div></header>;
}
