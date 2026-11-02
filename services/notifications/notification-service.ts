import type { NotificationType, Prisma } from '@prisma/client';
import { NotificationRepository } from '@/repositories/notification-repository';

export class NotificationService {
  static create(userId: string, input: {
    title: string;
    message: string;
    type?: NotificationType;
    severity?: string;
    actionUrl?: string | null;
    metadata?: Prisma.InputJsonValue;
  }) {
    return NotificationRepository.create(userId, input);
  }

  static success(userId: string, title: string, message: string, actionUrl?: string, metadata?: Prisma.InputJsonValue) {
    return this.create(userId, { title, message, type: 'SUCCESS', severity: 'success', actionUrl, metadata });
  }

  static info(userId: string, title: string, message: string, actionUrl?: string, metadata?: Prisma.InputJsonValue) {
    return this.create(userId, { title, message, type: 'INFO', severity: 'info', actionUrl, metadata });
  }

  static warning(userId: string, title: string, message: string, actionUrl?: string, metadata?: Prisma.InputJsonValue) {
    return this.create(userId, { title, message, type: 'WARNING', severity: 'warning', actionUrl, metadata });
  }

  static error(userId: string, title: string, message: string, actionUrl?: string, metadata?: Prisma.InputJsonValue) {
    return this.create(userId, { title, message, type: 'ERROR', severity: 'error', actionUrl, metadata });
  }
}
