import { Users } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/dashboard';
import { WorkspaceSwitcher } from '@/components/workspace';
import { getWorkspaces } from './actions';

export default async function WorkspacesPage() {
  const workspaces = await getWorkspaces();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Collaboration"
        title="Workspaces"
        description="Switch workspaces, create team spaces, and share startup projects securely."
        breadcrumbs={[{ label: 'Workspaces' }]}
        action={<div className="flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-card/80 px-3 text-sm text-muted-foreground"><Users className="h-4 w-4" />{workspaces.length} workspaces</div>}
      />
      <WorkspaceSwitcher initialWorkspaces={workspaces} />
    </PageContainer>
  );
}
