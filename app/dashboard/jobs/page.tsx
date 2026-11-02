import { ListChecks } from 'lucide-react';
import { JobDashboard } from '@/components/jobs';
import { PageContainer, PageHeader } from '@/components/dashboard';
import { getJobs } from './actions';

export default async function JobsPage() {
  const initialData = await getJobs();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Automation"
        title="Background Jobs"
        description="Monitor queued, running, completed, failed, and cancelled work across your projects."
        breadcrumbs={[{ label: 'Background Jobs' }]}
        action={<div className="flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-card/80 px-3 text-sm text-muted-foreground"><ListChecks className="h-4 w-4" />Queue monitor</div>}
      />
      <JobDashboard initialData={initialData} />
    </PageContainer>
  );
}
