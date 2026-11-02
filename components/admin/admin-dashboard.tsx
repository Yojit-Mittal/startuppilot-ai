'use client';

import Link from 'next/link';
import { Activity, BarChart3, Building2, HeartPulse, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type AdminData = Awaited<ReturnType<typeof import('@/app/admin/actions').getAdminDashboard>>;

export function AdminSidebar() {
  const items = [
    ['Dashboard', '#dashboard'],
    ['Users', '#users'],
    ['Organizations', '#organizations'],
    ['Workspaces', '#workspaces'],
    ['Operations', '#operations'],
    ['Monitoring', '#monitoring'],
    ['Logs', '#logs'],
  ] as const;
  return (
    <nav aria-label="Admin navigation" className="rounded-lg border border-border/70 bg-card/80 p-3 shadow-sm">
      {items.map(([label, href]) => <a key={href} href={href} className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">{label}</a>)}
    </nav>
  );
}

export function AdminDashboard({ data }: { data: AdminData }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[240px_1fr]">
      <AdminSidebar />
      <div className="space-y-6">
        <section id="dashboard" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AdminMetric label="Total Users" value={data.totalUsers} icon={Users} />
          <AdminMetric label="Organizations" value={data.totalOrganizations} icon={Building2} />
          <AdminMetric label="Active Workspaces" value={data.activeWorkspaces} icon={Building2} />
          <AdminMetric label="Projects" value={data.totalProjects} icon={BarChart3} />
        </section>
        <SystemHealth data={data} />
        <OperationsOverview data={data} />
        <AdminTable title="Users" id="users" headers={['Email', 'Name', 'Admin', 'Created']} rows={data.recentUsers.map((user) => [user.email ?? 'No email', user.name ?? 'Unnamed', user.isPlatformAdmin ? 'Yes' : 'No', new Date(user.createdAt).toLocaleDateString()])} />
        <AdminTable title="Organizations" id="organizations" headers={['Organization', 'Owner', 'Workspaces', 'Created']} rows={data.recentOrganizations.map((organization) => [organization.name, organization.owner.email ?? organization.owner.name ?? 'Unknown', organization._count.workspaces.toString(), new Date(organization.createdAt).toLocaleDateString()])} />
        <AdminTable title="Workspaces" id="workspaces" headers={['Workspace', 'Organization', 'Members', 'Projects', 'Created']} rows={data.recentWorkspaces.map((workspace) => [workspace.name, workspace.organization.name, workspace._count.members.toString(), workspace._count.projectAccess.toString(), new Date(workspace.createdAt).toLocaleDateString()])} />
      </div>
    </div>
  );
}

function AdminMetric({ label, value, icon: Icon }: { label: string; value: number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold">{value.toLocaleString()}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
      </CardContent>
    </Card>
  );
}

function SystemHealth({ data }: { data: AdminData }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><HeartPulse className="h-4 w-4 text-primary" />System Health</CardTitle></CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-3">
        <StatusPill label="Workspaces" value={`${data.activeWorkspaces} active`} />
        <StatusPill label="Background Jobs" value={`${data.queuedJobs} active`} />
        <StatusPill label="Failed Jobs" value={data.failedJobs.toLocaleString()} />
      </CardContent>
    </Card>
  );
}

function OperationsOverview({ data }: { data: AdminData }) {
  return (
    <Card id="operations" className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Activity className="h-4 w-4 text-primary" />Operations Overview</CardTitle></CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-3">
        <StatusPill label="Projects" value={data.totalProjects.toLocaleString()} />
        <StatusPill label="Reports" value={data.reportsGenerated.toLocaleString()} />
        <StatusPill label="Copilot Conversations" value={data.copilotConversations.toLocaleString()} />
      </CardContent>
    </Card>
  );
}

function StatusPill({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border border-border/70 bg-background/60 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm font-medium">{value}</p></div>;
}

function AdminTable({ title, id, headers, rows }: { title: string; id: string; headers: string[]; rows: string[][] }) {
  return (
    <Card id={id} className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-xs uppercase text-muted-foreground"><tr>{headers.map((header) => <th key={header} className="py-2 pr-4">{header}</th>)}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={`${title}-${index}`} className="border-t border-border/60">{row.map((cell, cellIndex) => <td key={`${title}-${index}-${cellIndex}`} className="py-3 pr-4">{cell}</td>)}</tr>)}</tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export function AdminLink() {
  return <Button asChild variant="outline"><Link href="/dashboard">Back to dashboard</Link></Button>;
}
