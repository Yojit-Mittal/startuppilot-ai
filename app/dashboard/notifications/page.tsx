import { CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NotificationCenter } from '@/components/notifications';
import { PageContainer, PageHeader } from '@/components/dashboard';
import { getNotifications, markAllRead } from './actions';

export default async function NotificationsPage() {
  const initialData = await getNotifications();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Workspace inbox"
        title="Notifications"
        description="Track completed jobs, failures, system notices, and project automation events."
        breadcrumbs={[{ label: 'Notifications' }]}
        action={<MarkAllReadButton disabled={!initialData.unreadCount} />}
      />
      <NotificationCenter initialData={initialData} />
    </PageContainer>
  );
}

function MarkAllReadButton({ disabled }: { disabled: boolean }) {
  return (
    <form action={async () => {
      'use server';
      await markAllRead();
    }}>
      <Button disabled={disabled} variant="outline" size="sm" className="gap-2">
        <CheckCheck className="h-3.5 w-3.5" />
        Mark all read
      </Button>
    </form>
  );
}
