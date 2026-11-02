import { notFound } from 'next/navigation';
import { Settings } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/dashboard';
import { PermissionMatrix, WorkspaceSettings } from '@/components/workspace';
import { getWorkspace } from '../../actions';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function WorkspaceSettingsPage({ params }: PageProps) {
  const { id } = await params;
  const workspace = await getWorkspace(id);
  if (!workspace) notFound();

  return (
    <PageContainer>
      <PageHeader
        eyebrow={workspace.organization.name}
        title={workspace.name}
        description={workspace.description ?? 'Workspace settings and project access.'}
        breadcrumbs={[{ label: 'Workspaces', href: '/dashboard/workspaces' }, { label: workspace.name }]}
        action={<div className="flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-card/80 px-3 text-sm text-muted-foreground"><Settings className="h-4 w-4" />Settings</div>}
      />
      <div className="space-y-6">
        <WorkspaceSettings workspace={workspace} />
        <PermissionMatrix workspace={workspace} />
      </div>
    </PageContainer>
  );
}
