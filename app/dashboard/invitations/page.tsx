import { Mail } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/dashboard';
import { InvitationCard } from '@/components/workspace';
import { getMyInvitations } from '@/app/dashboard/workspaces/actions';

export default async function InvitationsPage() {
  const invitations = await getMyInvitations();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Collaboration"
        title="Invitations"
        description="Accept or decline pending workspace invitations."
        breadcrumbs={[{ label: 'Invitations' }]}
        action={<div className="flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-card/80 px-3 text-sm text-muted-foreground"><Mail className="h-4 w-4" />{invitations.length} pending</div>}
      />
      <div className="grid gap-4">
        {invitations.map((invitation) => <InvitationCard key={invitation.id} invitation={invitation} mode="inbox" />)}
      </div>
    </PageContainer>
  );
}
