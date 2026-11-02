import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ChevronRight, Inbox, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardUser } from "./types";

export function PageContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8", className)}>{children}</div>;
}

export interface BreadcrumbEntry { label: string; href?: string }

export function Breadcrumbs({ items }: { items: BreadcrumbEntry[] }) {
  return <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground"><Link href="/dashboard" className="shrink-0 transition-colors hover:text-foreground">Workspace</Link>{items.map((item, index) => <span key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5"><ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" />{item.href ? <Link href={item.href} className="truncate transition-colors hover:text-foreground">{item.label}</Link> : <span className="truncate font-medium text-foreground">{item.label}</span>}</span>)}</nav>;
}

export function PageHeader({ title, description, eyebrow, breadcrumbs, action }: { title: string; description?: string; eyebrow?: string; breadcrumbs?: BreadcrumbEntry[]; action?: React.ReactNode }) {
  return <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div className="min-w-0 space-y-3">{breadcrumbs && <Breadcrumbs items={breadcrumbs} />}{eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>}<div><h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>{description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}</div></div>{action && <div className="shrink-0">{action}</div>}</div>;
}

export function DashboardGrid({ children, className }: { children: React.ReactNode; className?: string }) { return <div className={cn("grid gap-4", className)}>{children}</div>; }

export function SectionCard({ title, description, action, children, className }: { title?: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return <Card className={cn("border-border/70 bg-card/80 shadow-sm transition-shadow hover:shadow-md", className)}><CardHeader className={cn("flex flex-row items-start justify-between gap-4", !title && "hidden")}>{title && <div><CardTitle className="text-sm font-semibold">{title}</CardTitle>{description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}</div>}{action}</CardHeader><CardContent className={cn(title ? "pt-0" : "pt-6")}>{children}</CardContent></Card>;
}

export function StatsCard({ label, value, detail, icon: Icon, trend, tone = "primary" }: { label: string; value: string; detail: string; icon: LucideIcon; trend?: string; tone?: "primary" | "cyan" | "emerald" | "amber" }) {
  const tones = { primary: "bg-primary/10 text-primary", cyan: "bg-cyan-500/10 text-cyan-600", emerald: "bg-emerald-500/10 text-emerald-600", amber: "bg-amber-500/10 text-amber-600" };
  return <Card className="border-border/70 bg-card/80 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"><CardContent className="p-5"><div className="flex items-start justify-between gap-3"><div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", tones[tone])}><Icon className="h-5 w-5" /></div>{trend && <Badge variant="outline" className="border-emerald-500/20 bg-emerald-500/5 text-[11px] text-emerald-600">{trend}</Badge>}</div><p className="mt-5 text-xs font-medium text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></CardContent></Card>;
}

export function QuickActionCard({ title, description, icon: Icon, href, disabled }: { title: string; description: string; icon: LucideIcon; href?: string; disabled?: boolean }) {
  const content = <><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p></div><ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></>;
  const className = "group flex items-start gap-3 rounded-xl border border-border/70 bg-card/80 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60";
  return href && !disabled ? <Link href={href} className={className}>{content}</Link> : <button type="button" disabled={disabled} className={className}>{content}</button>;
}

export function ProfileCard({ user, action }: { user: DashboardUser; action?: React.ReactNode }) {
  const initials = user.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || user.email.slice(0, 2).toUpperCase();
  return <Card className="overflow-hidden border-border/70 bg-card/80 shadow-sm"><div className="h-20 bg-gradient-to-r from-indigo-500/20 via-primary/10 to-cyan-500/20" /><CardContent className="relative p-5 pt-0"><div className="-mt-8 flex items-end justify-between gap-3"><div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-primary/10 text-lg font-semibold text-primary">{user.avatarUrl ? <Image src={user.avatarUrl} alt="" width={64} height={64} className="h-full w-full object-cover" /> : initials}</div>{action}</div><div className="mt-4"><h2 className="font-semibold">{user.fullName || "Startup builder"}</h2><p className="mt-1 text-sm text-muted-foreground">{user.email}</p></div></CardContent></Card>;
}

export function NotificationCard({ title, description, time, unread, icon: Icon }: { title: string; description: string; time: string; unread?: boolean; icon?: LucideIcon }) {
  return <div className={cn("flex gap-3 rounded-xl border border-border/70 bg-card/70 p-4 transition-colors hover:bg-muted/40", unread && "border-primary/20 bg-primary/[0.03]")}><div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground", unread && "bg-primary/10 text-primary")}>{Icon ? <Icon className="h-4 w-4" /> : <Inbox className="h-4 w-4" />}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><p className="text-sm font-medium">{title}</p>{unread && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}</div><p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p><p className="mt-2 text-[11px] text-muted-foreground/70">{time}</p></div></div>;
}

export function EmptyState({ title, description, icon: Icon = Inbox, action }: { title: string; description: string; icon?: LucideIcon; action?: React.ReactNode }) {
  return <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/10 p-8 text-center"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><Icon className="h-5 w-5" /></div><h2 className="mt-4 text-sm font-semibold">{title}</h2><p className="mt-2 max-w-sm text-xs leading-5 text-muted-foreground">{description}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function SearchBar({ placeholder = "Search", className }: { placeholder?: string; className?: string }) { return <div className={cn("relative w-full", className)}><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label={placeholder} placeholder={placeholder} className="h-9 bg-background pl-9" /></div>; }

export function LoadingCard() { return <Card className="border-border/70"><CardContent className="space-y-4 p-5"><div className="flex items-center gap-3"><Skeleton className="h-9 w-9 rounded-lg" /><Skeleton className="h-4 w-32" /></div><Skeleton className="h-8 w-24" /><Skeleton className="h-3 w-40" /></CardContent></Card>; }
