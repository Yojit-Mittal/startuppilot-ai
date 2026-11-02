'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Archive, Bell, CheckCheck, Info, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { archiveNotification, deleteNotification, getNotificationCount, getNotifications, markAllRead, markRead } from '@/app/dashboard/notifications/actions';
import { formatRelativeTime } from '@/lib/notifications/utils';
import type { notificationTypeSchema } from '@/lib/notifications/validation';
import type { z } from 'zod';

type NotificationData = Awaited<ReturnType<typeof getNotifications>>;
type NotificationItem = NotificationData['notifications'][number];
type NotificationType = z.infer<typeof notificationTypeSchema>;

export function NotificationCenter({ initialData }: { initialData: NotificationData }) {
  const [status, setStatus] = useState<'all' | 'unread' | 'read'>('all');
  const [type, setType] = useState<NotificationType | 'all'>('all');
  const [search, setSearch] = useState('');
  const query = useQuery({
    queryKey: ['notifications', status, type, search],
    queryFn: () => getNotifications({ status, type: type === 'all' ? undefined : type, search: search || undefined }),
    initialData,
    refetchInterval: 8000,
  });

  const markAll = useMutation({ mutationFn: markAllRead, onSuccess: () => query.refetch() });

  const notifications = query.data.notifications;
  const unread = notifications.filter((notification) => !notification.isRead);
  const read = notifications.filter((notification) => notification.isRead);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input aria-label="Search notifications" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notifications" className="pl-9" />
        </div>
        <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
          <SelectTrigger aria-label="Filter read status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="unread">Unread</SelectItem>
            <SelectItem value="read">Read</SelectItem>
          </SelectContent>
        </Select>
        <Select value={type} onValueChange={(value) => setType(value as typeof type)}>
          <SelectTrigger aria-label="Filter notification type"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="SUCCESS">Success</SelectItem>
            <SelectItem value="INFO">Info</SelectItem>
            <SelectItem value="WARNING">Warning</SelectItem>
            <SelectItem value="ERROR">Error</SelectItem>
            <SelectItem value="SYSTEM">System</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" disabled={!query.data.unreadCount || markAll.isPending} onClick={() => markAll.mutate()} className="gap-2">
          <CheckCheck className="h-4 w-4" />
          Mark all read
        </Button>
      </div>

      <div aria-live="polite" className="sr-only">
        {query.data.unreadCount} unread notifications
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <NotificationList title="Unread" notifications={unread} empty="No unread notifications." onChanged={() => query.refetch()} />
        <NotificationList title="Read" notifications={read} empty="No read notifications yet." onChanged={() => query.refetch()} />
      </div>
    </div>
  );
}

export function NotificationList({ title, notifications, empty, onChanged }: { title: string; notifications: NotificationItem[]; empty: string; onChanged: () => void }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">{title}</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{notifications.length}</span>
        </div>
        {notifications.length ? notifications.map((notification) => <NotificationCard key={notification.id} notification={notification} onChanged={onChanged} />) : (
          <div className="rounded-lg border border-dashed border-border/80 p-6 text-center text-sm text-muted-foreground">{empty}</div>
        )}
      </CardContent>
    </Card>
  );
}

export function NotificationCard({ notification, onChanged }: { notification: NotificationItem; onChanged: () => void }) {
  const read = useMutation({ mutationFn: () => markRead(notification.id), onSuccess: onChanged });
  const archive = useMutation({ mutationFn: () => archiveNotification(notification.id), onSuccess: onChanged });
  const remove = useMutation({ mutationFn: () => deleteNotification(notification.id), onSuccess: onChanged });
  return (
    <article className={`rounded-lg border p-4 ${notification.isRead ? 'border-border/70 bg-background/70' : 'border-primary/25 bg-primary/[0.03]'}`}>
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Info className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">{notification.title}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{notification.message}</p>
            </div>
            {!notification.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{notification.type}</span>
            <span>{formatRelativeTime(notification.createdAt)}</span>
            {notification.actionUrl && <Link href={notification.actionUrl} className="font-medium text-primary hover:underline">Open</Link>}
          </div>
        </div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        {!notification.isRead && <Button size="sm" variant="outline" disabled={read.isPending} onClick={() => read.mutate()}>Mark read</Button>}
        <Button size="sm" variant="outline" disabled={archive.isPending} onClick={() => archive.mutate()} className="gap-2">
          <Archive className="h-4 w-4" />
          Archive
        </Button>
        <Button size="sm" variant="ghost" disabled={remove.isPending} onClick={() => remove.mutate()} aria-label={`Delete ${notification.title}`}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </article>
  );
}

export function NotificationBadge() {
  const query = useQuery({
    queryKey: ['notification-count'],
    queryFn: getNotificationCount,
    refetchInterval: 10000,
  });
  const count = query.data ?? 0;
  if (!count) return <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-background" />;
  return <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-primary px-1.5 py-0.5 text-center text-[10px] font-semibold text-primary-foreground">{count > 99 ? '99+' : count}</span>;
}

export function NotificationDrawer({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-border/70 bg-card/80 p-4 shadow-sm">{children}</div>;
}

export function EmptyNotificationState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/10 p-8 text-center">
      <Bell className="h-5 w-5 text-muted-foreground" />
      <p className="mt-3 text-sm font-medium">You are all caught up</p>
      <p className="mt-1 text-xs text-muted-foreground">New updates will appear here as your workspace grows.</p>
    </div>
  );
}
