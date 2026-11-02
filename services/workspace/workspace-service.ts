import { ActivityRepository } from '@/repositories/activity-repository';
import { WorkspaceRepository } from '@/repositories/workspace-repository';
import { OrganizationService } from './organization-service';
import { AccessControlService } from './access-control-service';

export class WorkspaceService {
  static async create(userId: string, input: { organizationId?: string; organizationName?: string; name: string; description?: string | null }) {
    const organization = input.organizationId
      ? await WorkspaceRepository.findOrganizationForUser(userId, input.organizationId)
      : await OrganizationService.create(userId, { name: input.organizationName ?? `${input.name} Organization` });

    if (!organization) throw new Error('Organization not found or access denied');

    const workspace = await WorkspaceRepository.createWorkspace({
      organizationId: organization.id,
      name: input.name,
      description: input.description,
    });
    await WorkspaceRepository.addMember(workspace.id, userId, 'OWNER', 'ACTIVE');
    await ActivityRepository.create({ userId, workspaceId: workspace.id, eventType: 'Workspace Created', message: `${workspace.name} was created.` });
    return workspace;
  }

  static async update(userId: string, workspaceId: string, input: { name: string; description?: string | null }) {
    await AccessControlService.requireWorkspaceRole(userId, workspaceId, 'ADMIN');
    const workspace = await WorkspaceRepository.updateWorkspace(workspaceId, input);
    await ActivityRepository.create({ userId, workspaceId, eventType: 'Workspace Updated', message: `${workspace.name} settings were updated.` });
    return workspace;
  }

  static async delete(userId: string, workspaceId: string) {
    await AccessControlService.requireWorkspaceRole(userId, workspaceId, 'OWNER');
    const workspace = await WorkspaceRepository.findWorkspace(workspaceId);
    if (!workspace) throw new Error('Workspace not found');
    await ActivityRepository.create({ userId, workspaceId, eventType: 'Workspace Deleted', message: `${workspace.name} was deleted.` });
    return WorkspaceRepository.deleteWorkspace(workspaceId);
  }

  static list(userId: string, search?: string) {
    return WorkspaceRepository.listWorkspaces(userId, search);
  }

  static dashboard(userId: string, workspaceId: string) {
    return WorkspaceRepository.getWorkspaceDashboard(userId, workspaceId);
  }
}
