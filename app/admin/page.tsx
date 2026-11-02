import { ShieldCheck } from 'lucide-react';
import { AdminDashboard, AdminLink } from '@/components/admin';
import { PageContainer, PageHeader } from '@/components/dashboard';
import { MonitoringDashboard } from '@/components/system';
import { getAdminDashboard, getApplicationLogs, getPerformanceMetrics, getSystemHealth } from './actions';

export default async function AdminPage() {
  const [data, health, performance, logs] = await Promise.all([
    getAdminDashboard(),
    getSystemHealth(),
    getPerformanceMetrics(),
    getApplicationLogs(),
  ]);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Platform Admin"
        title="Admin Panel"
        description="Monitor users, organizations, workspaces, projects, jobs, health, analytics, and system logs."
        breadcrumbs={[{ label: 'Admin' }]}
        action={<AdminLink />}
      />
      <div className="mb-4 flex h-9 w-fit items-center gap-2 rounded-lg border border-border/70 bg-card/80 px-3 text-sm text-muted-foreground">
        <ShieldCheck className="h-4 w-4" />
        Platform admins only
      </div>
      <AdminDashboard data={data} />
      <div className="mt-6">
        <MonitoringDashboard health={health} performance={performance} logs={logs} />
      </div>
    </PageContainer>
  );
}
