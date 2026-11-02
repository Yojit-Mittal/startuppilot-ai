import type { ProjectPermission, WorkspaceRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const roleRank: Record<WorkspaceRole, number> = {
  VIEWER: 1,
  EDITOR: 2,
  ADMIN: 3,
  OWNER: 4,
};

const permissionRank: Record<ProjectPermission, number> = {
  READ: 1,
  WRITE: 2,
  ADMIN: 3,
};

export class AccessControlService {
  static canRoleManageMembers(role: WorkspaceRole) {
    return roleRank[role] >= roleRank.ADMIN;
  }

  static canRoleEditProjects(role: WorkspaceRole) {
    return roleRank[role] >= roleRank.EDITOR;
  }

  static async requireWorkspaceRole(userId: string, workspaceId: string, minimumRole: WorkspaceRole) {
    const member = await prisma.workspaceMember.findFirst({
      where: { workspaceId, userId, status: 'ACTIVE' },
    });
    if (!member || roleRank[member.role] < roleRank[minimumRole]) throw new Error('Permission denied');
    return member;
  }

  static async requireProjectPermission(userId: string, projectId: string, permission: ProjectPermission) {
    const project = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true, userId: true } });
    if (!project) throw new Error('Project not found');
    if (project.userId === userId) return { source: 'owner' as const, project };

    const access = await prisma.projectAccess.findFirst({
      where: {
        projectId,
        permission: { in: allowedPermissions(permission) },
        workspace: {
          members: {
            some: {
              userId,
              status: 'ACTIVE',
              role: { in: allowedRoles(permission) },
            },
          },
        },
      },
      include: { workspace: true },
    });

    if (!access) throw new Error('Permission denied');
    return { source: 'workspace' as const, project, access };
  }

  static async hasProjectPermission(userId: string, projectId: string, permission: ProjectPermission) {
    try {
      await this.requireProjectPermission(userId, projectId, permission);
      return true;
    } catch {
      return false;
    }
  }

  static projectAccessWhere(userId: string, permission: ProjectPermission = 'READ') {
    return {
      OR: [
        { userId },
        {
          projectAccess: {
            some: {
              permission: { in: allowedPermissions(permission) },
              workspace: {
                members: {
                  some: {
                    userId,
                    status: 'ACTIVE' as const,
                    role: { in: allowedRoles(permission) },
                  },
                },
              },
            },
          },
        },
      ],
    };
  }
}

function allowedPermissions(permission: ProjectPermission): ProjectPermission[] {
  return (Object.keys(permissionRank) as ProjectPermission[]).filter((candidate) => permissionRank[candidate] >= permissionRank[permission]);
}

function allowedRoles(permission: ProjectPermission): WorkspaceRole[] {
  if (permission === 'READ') return ['OWNER', 'ADMIN', 'EDITOR', 'VIEWER'];
  if (permission === 'WRITE') return ['OWNER', 'ADMIN', 'EDITOR'];
  return ['OWNER', 'ADMIN'];
}
