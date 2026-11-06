"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getNotifications, markAllRead, markRead } from "@/app/dashboard/notifications/actions";
import { formatRelativeTime } from "@/lib/notifications/utils";

export function NotificationMenu() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["notifications", "menu"],
    queryFn: () => getNotifications({ limit: 5 }),
    refetchInterval: 10_000,
  });
  const markOneRead = useMutation({
    mutationFn: markRead,
    onSuccess: async () => {
      await query.refetch();
      await queryClient.invalidateQueries({ queryKey: ["notification-count"] });
    },
  });
  const markAll = useMutation({
    mutationFn: markAllRead,
    onSuccess: async () => {
      await query.refetch();
      await queryClient.invalidateQueries({ queryKey: ["notification-count"] });
    },
  });
  const unreadCount = query.data?.unreadCount ?? 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Open notifications"
        >
          <Bell className="h-[18px] w-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-primary px-1.5 py-0.5 text-center text-[10px] font-semibold text-primary-foreground">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(24rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">
              {unreadCount ? `${unreadCount} unread` : "You are all caught up"}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={markAll.isPending}
              onClick={() => markAll.mutate()}
              className="h-8 gap-1.5 text-xs"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator className="mx-0 my-0" />
        <div className="max-h-80 overflow-y-auto p-2">
          {query.isLoading && (
            <div className="flex items-center justify-center gap-2 px-3 py-8 text-sm text-muted-foreground">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading notifications
            </div>
          )}
          {query.isError && (
            <p className="px-3 py-8 text-center text-sm text-destructive">
              Notifications could not be loaded. Try again from the notifications page.
            </p>
          )}
          {query.data && query.data.notifications.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No notifications yet.
            </p>
          )}
          {query.data?.notifications.map((notification) => (
            <Link
              key={notification.id}
              href={notification.actionUrl ?? "/dashboard/notifications"}
              onClick={() => {
                if (!notification.isRead) markOneRead.mutate(notification.id);
              }}
              className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-start gap-2">
                {!notification.isRead && (
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"
                    aria-label="Unread"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{notification.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                    {notification.message}
                  </p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground/70">
                    {formatRelativeTime(notification.createdAt)}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <DropdownMenuSeparator className="mx-0 my-0" />
        <Link
          href="/dashboard/notifications"
          className="block px-4 py-3 text-center text-sm font-medium text-primary transition-colors hover:bg-muted"
        >
          View all notifications
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
