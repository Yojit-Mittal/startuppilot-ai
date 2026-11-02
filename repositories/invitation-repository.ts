import type { InvitationStatus, WorkspaceRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export class InvitationRepository {
  static findPending(workspaceId: string, email: string) {
    return prisma.workspaceInvitation.findFirst({
      where: { workspaceId, email: { equals: email, mode: 'insensitive' }, status: 'PENDING' },
    });
  }

  static create(data: { workspaceId: string; email: string; role: WorkspaceRole; token: string; invitedById: string; userId?: string | null; expiresAt: Date }) {
    return prisma.workspaceInvitation.create({
      data: {
        workspaceId: data.workspaceId,
        email: data.email.toLowerCase(),
        role: data.role,
        token: data.token,
        invitedById: data.invitedById,
        userId: data.userId ?? null,
        expiresAt: data.expiresAt,
      },
    });
  }

  static listForWorkspace(workspaceId: string, search?: string) {
    return prisma.workspaceInvitation.findMany({
      where: {
        workspaceId,
        ...(search ? { email: { contains: search, mode: 'insensitive' } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static listForUser(userId: string, email?: string | null) {
    return prisma.workspaceInvitation.findMany({
      where: {
        status: 'PENDING',
        OR: [
          { userId },
          ...(email ? [{ email: { equals: email, mode: 'insensitive' as const } }] : []),
        ],
      },
      include: { workspace: { include: { organization: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  static findForAction(invitationId: string) {
    return prisma.workspaceInvitation.findUnique({
      where: { id: invitationId },
      include: { workspace: true },
    });
  }

  static updateStatus(invitationId: string, status: InvitationStatus, data: { acceptedAt?: Date; declinedAt?: Date } = {}) {
    return prisma.workspaceInvitation.update({
      where: { id: invitationId },
      data: { status, ...data },
    });
  }
}
