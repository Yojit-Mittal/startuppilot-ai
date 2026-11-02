'use server';

import { revalidatePath } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { requireAuth } from '@/lib/auth/session';
import { createNotificationSchema, notificationListQuerySchema } from '@/lib/notifications/validation';
import { serializeNotification } from '@/lib/notifications/utils';
import { NotificationRepository } from '@/repositories/notification-repository';
import { NotificationService } from '@/services/notifications';

export async function createNotification(input: unknown) {
  try {
    const user = await requireAuth('/dashboard/notifications');
    const request = createNotificationSchema.parse(input);
    const notification = await NotificationService.create(user.id, {
      ...request,
      metadata: request.metadata as Prisma.InputJsonValue | undefined,
    });
    revalidatePath('/dashboard/notifications');
    return { success: true as const, data: serializeNotification(notification) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to create notification' };
  }
}

export async function getNotifications(input?: unknown) {
  const user = await requireAuth('/dashboard/notifications');
  const query = notificationListQuerySchema.parse(input ?? {});
  const [notifications, unreadCount] = await Promise.all([
    NotificationRepository.list(user.id, query),
    NotificationRepository.countUnread(user.id),
  ]);
  return {
    notifications: notifications.map(serializeNotification),
    unreadCount,
  };
}

export async function getNotificationCount() {
  const user = await requireAuth('/dashboard/notifications');
  return NotificationRepository.countUnread(user.id);
}

export async function markRead(notificationId: string) {
  const user = await requireAuth('/dashboard/notifications');
  await NotificationRepository.markRead(user.id, notificationId);
  revalidatePath('/dashboard/notifications');
  return { success: true as const };
}

export async function markAllRead() {
  const user = await requireAuth('/dashboard/notifications');
  await NotificationRepository.markAllRead(user.id);
  revalidatePath('/dashboard/notifications');
  return { success: true as const };
}

export async function deleteNotification(notificationId: string) {
  const user = await requireAuth('/dashboard/notifications');
  await NotificationRepository.delete(user.id, notificationId);
  revalidatePath('/dashboard/notifications');
  return { success: true as const };
}

export async function archiveNotification(notificationId: string) {
  const user = await requireAuth('/dashboard/notifications');
  await NotificationRepository.archive(user.id, notificationId);
  revalidatePath('/dashboard/notifications');
  return { success: true as const };
}
