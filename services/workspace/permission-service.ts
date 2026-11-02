import { ActivityRepository } from '@/repositories/activity-repository';
import { ProjectRepository } from '@/repositories/project-repository';
import { WorkspaceRepository } from '@/repositories/workspace-repository';
import { AccessControlService } from './access-control-service';

export class PermissionService {
  static async changeRole(userId: string, memberId: string, role: 'ADMIN' | 'EDITOR' | 'VIEWER') {
    const member = await WorkspaceRepository.getMember(memberId);
    if (!member) throw new Error('Member not found');
    await AccessControlService.requireWorkspaceRole(userId, member.workspaceId, 'ADMIN');
    if (member.role === 'OWNER') throw new Error('Workspace owners cannot be reassigned');
    const updated = await WorkspaceRepository.updateMember(member.id, { role });
    await ActivityRepository.create({ userId, workspaceId: member.workspaceId, eventType: 'Role Changed', message: `${member.user.email ?? 'Member'} is now ${role}.` });
    return updated;
  }

  static async removeMember(userId: string, memberId: string) {
    const member = await WorkspaceRepository.getMember(memberId);
    if (!member) throw new Error('Member not found');
    await AccessControlService.requireWorkspaceRole(userId, member.workspaceId, 'ADMIN');
    if (member.role === 'OWNER') throw new Error('Workspace owners cannot be removed');
    const removed = await WorkspaceRepository.removeMember(member.id);
    await ActivityRepository.create({ userId, workspaceId: member.workspaceId, eventType: 'Member Removed', message: `${member.user.email ?? 'Member'} was removed.` });
    return removed;
  }

  static async shareProject(userId: string, input: { projectId: string; workspaceId: string; permission: 'READ' | 'WRITE' | 'ADMIN' }) {
    await AccessControlService.requireProjectPermission(userId, input.projectId, 'ADMIN');
    await AccessControlService.requireWorkspaceRole(userId, input.workspaceId, 'ADMIN');
    const access = await WorkspaceRepository.shareProject(input.projectId, input.workspaceId, input.permission);
    await ActivityRepository.create({ userId, workspaceId: input.workspaceId, projectId: input.projectId, eventType: 'Project Shared', message: `Project shared with ${input.permission} permission.` });
    return access;
  }

  static async removeProjectAccess(userId: string, accessId: string) {
    const access = await WorkspaceRepository.getProjectAccess(accessId);
    if (!access) throw new Error('Project access not found');
    await AccessControlService.requireProjectPermission(userId, access.projectId, 'ADMIN');
    await AccessControlService.requireWorkspaceRole(userId, access.workspaceId, 'ADMIN');
    await ActivityRepository.create({ userId, workspaceId: access.workspaceId, projectId: access.projectId, eventType: 'Project Access Removed', message: 'Project access was removed from the workspace.' });
    return WorkspaceRepository.removeProjectAccess(access.id);
  }

  static async transferOwnership(userId: string, projectId: string, newOwnerId: string) {
    await AccessControlService.requireProjectPermission(userId, projectId, 'ADMIN');
    const project = await ProjectRepository.transferOwnership(userId, projectId, newOwnerId);
    if (!project) throw new Error('Only the current owner can transfer ownership');
    await ActivityRepository.create({ userId, projectId, eventType: 'Project Ownership Transferred', message: 'Project ownership was transferred.', metadata: { newOwnerId } });
    return project;
  }
}
