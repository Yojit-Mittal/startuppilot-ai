"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Building2, CircleHelp, Inbox, LayoutDashboard, ListChecks, LogOut, PanelLeftClose, PanelLeftOpen, Settings, Sparkles, UserRound, Users, X, FolderKanban } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { LogoutButton } from "@/components/auth/logout-button";
import type { DashboardNavItem, DashboardUser } from "./types";

const navigation: DashboardNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/dashboard/projects", icon: FolderKanban },
  { label: "Organizations", href: "/dashboard/organizations", icon: Building2 },
  { label: "Workspaces", href: "/dashboard/workspaces", icon: Users },
  { label: "Invitations", href: "/dashboard/invitations", icon: Inbox },
  { label: "Background Jobs", href: "/dashboard/jobs", icon: ListChecks },
  { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Account", href: "/dashboard/account", icon: UserRound },
  { label: "Help & support", href: "/dashboard/help", icon: CircleHelp },
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
];

function isActive(pathname: string, href: string) { return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`); }

export function SidebarItem({ item, collapsed, onNavigate }: { item: DashboardNavItem; collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = isActive(pathname, item.href);
  const link = <Link href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={cn("group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground", collapsed && "justify-center px-0")}>{<item.icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-primary" : "text-muted-foreground/80")} />}<AnimatePresence initial={false}>{!collapsed && <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} className="min-w-0 flex-1 truncate">{item.label}</motion.span>}</AnimatePresence>{!collapsed && item.badge && <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{item.badge}</span>}</Link>;
  return collapsed ? <Tooltip><TooltipTrigger asChild>{link}</TooltipTrigger><TooltipContent side="right">{item.label}</TooltipContent></Tooltip> : link;
}

export function SidebarGroup({ label, children, collapsed }: { label: string; children: React.ReactNode; collapsed?: boolean }) {
  return <div className="space-y-1"><p className={cn("mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/60", collapsed && "sr-only")}>{label}</p>{children}</div>;
}

export function SidebarFooter({ children }: { children: React.ReactNode }) {
  return <div className="space-y-2 border-t border-border/60 p-3">{children}</div>;
}

export function Sidebar({ collapsed, mobileOpen, onToggle, onClose, onNavigate, user }: { collapsed: boolean; mobileOpen: boolean; onToggle: () => void; onClose: () => void; onNavigate: () => void; user: DashboardUser }) {
  return <TooltipProvider delayDuration={250}><AnimatePresence>{mobileOpen && <motion.button type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-label="Close navigation" className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden" />}</AnimatePresence><motion.aside initial={false} animate={{ width: collapsed ? 76 : 260, x: mobileOpen ? 0 : undefined }} className={cn("fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border/70 bg-card/95 shadow-xl shadow-slate-950/5 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full", collapsed ? "lg:w-[76px]" : "lg:w-[260px]", "w-[260px]")} aria-label="Main navigation"><div className="flex h-16 items-center gap-3 border-b border-border/60 px-4"><Link href="/dashboard" onClick={onNavigate} className={cn("flex min-w-0 items-center gap-2.5", collapsed && "mx-auto")}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/20"><Sparkles className="h-4 w-4" /></span>{!collapsed && <span className="truncate text-sm font-semibold tracking-tight">StartupPilot<span className="text-primary"> AI</span></span>}</Link><button type="button" onClick={onClose} className="ml-auto rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden" aria-label="Close navigation"><X className="h-4 w-4" /></button>{!collapsed && <button type="button" onClick={onToggle} className="ml-auto hidden rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:block" aria-label="Collapse sidebar"><PanelLeftClose className="h-4 w-4" /></button>}</div><nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard navigation"><p className={cn("mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/60", collapsed && "sr-only")}>Workspace</p>{navigation.map((item) => <SidebarItem key={item.href} item={item} collapsed={collapsed} onNavigate={onNavigate} />)}</nav><div className="space-y-2 border-t border-border/60 p-3"><LogoutButton variant="ghost" size={collapsed ? "icon" : "default"} className={cn("w-full justify-start text-muted-foreground hover:bg-destructive/10 hover:text-destructive", collapsed && "justify-center px-0")} leftIcon={<LogOut className="h-4 w-4" />} aria-label="Log out">{!collapsed && "Log out"}</LogoutButton>{!collapsed && <p className="truncate px-3 text-[10px] text-muted-foreground/60">{user.email}</p>}{collapsed && <button type="button" onClick={onToggle} className="mt-1 flex h-9 w-full items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground lg:flex" aria-label="Expand sidebar"><PanelLeftOpen className="h-4 w-4" /></button>}</div></motion.aside></TooltipProvider>;
}
