import { prisma } from '@/lib/prisma';
import { ActivityRepository } from '@/repositories/activity-repository';
import { InvitationRepository } from '@/repositories/invitation-repository';
import { WorkspaceRepository } from '@/repositories/workspace-repository';
import { NotificationService } from '@/services/notifications';
import { AccessControlService } from './access-control-service';

const invitationTtlDays = 7;

export class InvitationService {
  static async invite(inviterId: string, input: { workspaceId: string; email: string; role: 'ADMIN' | 'EDITOR' | 'VIEWER' }) {
    await AccessControlService.requireWorkspaceRole(inviterId, input.workspaceId, 'ADMIN');
    const existing = await InvitationRepository.findPending(input.workspaceId, input.email);
    if (existing && existing.expiresAt > new Date()) throw new Error('This email already has a pending invitation');

    const invitedUser = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
    const invitation = await InvitationRepository.create({
      workspaceId: input.workspaceId,
      email: input.email,
      role: input.role,
      invitedById: inviterId,
      userId: invitedUser?.id,
      token: crypto.randomUUID().replaceAll('-', ''),
      expiresAt: new Date(Date.now() + invitationTtlDays * 24 * 60 * 60 * 1000),
    });

    await ActivityRepository.create({ userId: inviterId, workspaceId: input.workspaceId, eventType: 'Member Invited', message: `${input.email} was invited as ${input.role}.` });
    if (invitedUser) {
      await NotificationService.info(invitedUser.id, 'Workspace invitation', `You were invited to join a workspace as ${input.role}.`, '/dashboard/invitations', { invitationId: invitation.id });
    }
    return invitation;
  }

  static async accept(userId: string, email: string | null | undefined, invitationId: string) {
    const invitation = await InvitationRepository.findForAction(invitationId);
    if (!invitation || invitation.status !== 'PENDING') throw new Error('Invitation not found');
    if (invitation.expiresAt <= new Date()) {
      await InvitationRepository.updateStatus(invitation.id, 'EXPIRED');
      throw new Error('Invitation expired');
    }
    if (invitation.userId && invitation.userId !== userId) throw new Error('Permission denied');
    if (!invitation.userId && invitation.email.toLowerCase() !== email?.toLowerCase()) throw new Error('Permission denied');

    await WorkspaceRepository.addMember(invitation.workspaceId, userId, invitation.role, 'ACTIVE');
    const updated = await InvitationRepository.updateStatus(invitation.id, 'ACCEPTED', { acceptedAt: new Date() });
    await ActivityRepository.create({ userId, workspaceId: invitation.workspaceId, eventType: 'Member Joined', message: `${email ?? 'A member'} joined the workspace.` });
    return updated;
  }

  static async decline(userId: string, email: string | null | undefined, invitationId: string) {
    const invitation = await InvitationRepository.findForAction(invitationId);
    if (!invitation || invitation.status !== 'PENDING') throw new Error('Invitation not found');
    if (invitation.userId && invitation.userId !== userId) throw new Error('Permission denied');
    if (!invitation.userId && invitation.email.toLowerCase() !== email?.toLowerCase()) throw new Error('Permission denied');
    return InvitationRepository.updateStatus(invitation.id, 'DECLINED', { declinedAt: new Date() });
  }

  static async cancel(userId: string, invitationId: string) {
    const invitation = await InvitationRepository.findForAction(invitationId);
    if (!invitation) throw new Error('Invitation not found');
    await AccessControlService.requireWorkspaceRole(userId, invitation.workspaceId, 'ADMIN');
    await ActivityRepository.create({ userId, workspaceId: invitation.workspaceId, eventType: 'Invitation Cancelled', message: `${invitation.email}'s invitation was cancelled.` });
    return InvitationRepository.updateStatus(invitation.id, 'CANCELLED');
  }

  static async resend(userId: string, invitationId: string) {
    const invitation = await InvitationRepository.findForAction(invitationId);
    if (!invitation) throw new Error('Invitation not found');
    await AccessControlService.requireWorkspaceRole(userId, invitation.workspaceId, 'ADMIN');
    return prisma.workspaceInvitation.update({
      where: { id: invitation.id },
      data: {
        status: 'PENDING',
        token: crypto.randomUUID().replaceAll('-', ''),
        expiresAt: new Date(Date.now() + invitationTtlDays * 24 * 60 * 60 * 1000),
      },
    });
  }
}
