import type { NotificationType, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type { NotificationListQuery } from '@/lib/notifications/validation';

export class NotificationRepository {
  static create(userId: string, data: {
    title: string;
    message: string;
    type?: NotificationType;
    severity?: string;
    actionUrl?: string | null;
    metadata?: Prisma.InputJsonValue;
  }) {
    return prisma.notification.create({
      data: {
        userId,
        title: data.title,
        message: data.message,
        type: data.type ?? 'INFO',
        severity: data.severity ?? 'info',
        actionUrl: data.actionUrl ?? null,
        metadata: data.metadata ?? {},
      },
    });
  }

  static list(userId: string, query: NotificationListQuery) {
    return prisma.notification.findMany({
      where: {
        userId,
        archivedAt: null,
        ...(query.type ? { type: query.type } : {}),
        ...(query.status === 'unread' ? { isRead: false } : query.status === 'read' ? { isRead: true } : {}),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: 'insensitive' } },
                { message: { contains: query.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: query.limit,
    });
  }

  static countUnread(userId: string) {
    return prisma.notification.count({ where: { userId, isRead: false, archivedAt: null } });
  }

  static markRead(userId: string, notificationId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  static markAllRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  static delete(userId: string, notificationId: string) {
    return prisma.notification.deleteMany({ where: { id: notificationId, userId } });
  }

  static archive(userId: string, notificationId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { archivedAt: new Date(), isRead: true, readAt: new Date() },
    });
  }
}
