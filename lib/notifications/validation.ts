import { z } from 'zod';

export const notificationTypeSchema = z.enum(['SUCCESS', 'INFO', 'WARNING', 'ERROR', 'SYSTEM']);

export const createNotificationSchema = z.object({
  title: z.string().min(1).max(160),
  message: z.string().min(1).max(2000),
  type: notificationTypeSchema.default('INFO'),
  severity: z.string().min(1).max(40).default('info'),
  actionUrl: z.string().max(500).optional().nullable(),
  metadata: z.record(z.unknown()).optional(),
});

export const notificationListQuerySchema = z.object({
  type: notificationTypeSchema.optional(),
  status: z.enum(['all', 'unread', 'read']).default('all'),
  search: z.string().max(120).optional(),
  limit: z.number().int().min(1).max(100).default(50),
});

export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
export type NotificationListQuery = z.infer<typeof notificationListQuerySchema>;
