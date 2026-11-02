import { notFound } from 'next/navigation';
import { Users } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/dashboard';
import { InvitationPanel, MemberTable } from '@/components/workspace';
import { getWorkspace } from '../../actions';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function WorkspaceMembersPage({ params }: PageProps) {
  const { id } = await params;
  const workspace = await getWorkspace(id);
  if (!workspace) notFound();

  return (
    <PageContainer>
      <PageHeader
        eyebrow={workspace.organization.name}
        title={`${workspace.name} Members`}
        description="Invite teammates, update roles, review pending invitations, and audit member activity."
        breadcrumbs={[{ label: 'Workspaces', href: '/dashboard/workspaces' }, { label: workspace.name, href: `/dashboard/workspaces/${workspace.id}/settings` }, { label: 'Members' }]}
        action={<div className="flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-card/80 px-3 text-sm text-muted-foreground"><Users className="h-4 w-4" />{workspace.members.length} members</div>}
      />
      <div className="space-y-6">
        <MemberTable workspace={workspace} />
        <InvitationPanel invitations={workspace.invitations} />
        <ActivityTimeline activities={workspace.activityLogs} />
      </div>
    </PageContainer>
  );
}

function ActivityTimeline({ activities }: { activities: NonNullable<Awaited<ReturnType<typeof getWorkspace>>>['activityLogs'] }) {
  return (
    <div className="rounded-lg border border-border/70 bg-card/80 p-4 shadow-sm">
      <h2 className="text-sm font-semibold">Activity Timeline</h2>
      <div className="mt-4 space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="rounded-lg border border-border/70 p-3">
            <p className="text-sm font-medium">{activity.eventType}</p>
            <p className="mt-1 text-sm text-muted-foreground">{activity.message}</p>
            <p className="mt-2 text-xs text-muted-foreground">{new Date(activity.createdAt).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
