import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export class ActivityRepository {
  static create(data: {
    userId?: string | null;
    workspaceId?: string | null;
    projectId?: string | null;
    eventType: string;
    message: string;
    metadata?: Prisma.InputJsonValue;
  }) {
    return prisma.$transaction(async (tx) => {
      const activity = await tx.activityLog.create({
        data: {
          userId: data.userId ?? null,
          workspaceId: data.workspaceId ?? null,
          projectId: data.projectId ?? null,
          eventType: data.eventType,
          message: data.message,
          metadata: data.metadata ?? {},
        },
      });

      if (data.projectId && !data.workspaceId) {
        const access = await tx.projectAccess.findMany({ where: { projectId: data.projectId }, select: { workspaceId: true } });
        if (access.length) {
          await tx.activityLog.createMany({
            data: access.map((item) => ({
              userId: data.userId ?? null,
              workspaceId: item.workspaceId,
              projectId: data.projectId ?? null,
              eventType: data.eventType,
              message: data.message,
              metadata: data.metadata ?? {},
            })),
          });
        }
      }

      return activity;
    });
  }
}
