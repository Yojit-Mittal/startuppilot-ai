import type { MemberStatus, Prisma, ProjectPermission, WorkspaceRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export class WorkspaceRepository {
  static createOrganization(data: { ownerId: string; name: string; slug: string; logoUrl?: string | null }) {
    return prisma.organization.create({
      data: {
        ownerId: data.ownerId,
        name: data.name,
        slug: data.slug,
        logoUrl: data.logoUrl ?? null,
      },
    });
  }

  static findOrganizationForUser(userId: string, organizationId: string) {
    return prisma.organization.findFirst({
      where: {
        id: organizationId,
        OR: [
          { ownerId: userId },
          { workspaces: { some: { members: { some: { userId, status: 'ACTIVE' } } } } },
        ],
      },
    });
  }

  static listOrganizations(userId: string) {
    return prisma.organization.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { workspaces: { some: { members: { some: { userId, status: 'ACTIVE' } } } } },
        ],
      },
      include: {
        workspaces: {
          where: { members: { some: { userId, status: 'ACTIVE' } } },
          orderBy: { updatedAt: 'desc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  static createWorkspace(data: { organizationId: string; name: string; description?: string | null }) {
    return prisma.workspace.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        description: data.description ?? null,
      },
    });
  }

  static updateWorkspace(workspaceId: string, data: { name: string; description?: string | null }) {
    return prisma.workspace.update({
      where: { id: workspaceId },
      data: { name: data.name, description: data.description ?? null },
    });
  }

  static deleteWorkspace(workspaceId: string) {
    return prisma.workspace.delete({ where: { id: workspaceId } });
  }

  static findWorkspace(workspaceId: string) {
    return prisma.workspace.findUnique({ where: { id: workspaceId }, include: { organization: true } });
  }

  static listWorkspaces(userId: string, search?: string) {
    return prisma.workspace.findMany({
      where: {
        members: { some: { userId, status: 'ACTIVE' } },
        ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
      },
      include: {
        organization: true,
        members: { where: { status: 'ACTIVE' }, include: { user: { select: { email: true, name: true, image: true } } } },
        projectAccess: { include: { project: { select: { startupName: true, tagline: true, userId: true } } } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  static getWorkspaceDashboard(userId: string, workspaceId: string) {
    return prisma.workspace.findFirst({
      where: { id: workspaceId, members: { some: { userId, status: 'ACTIVE' } } },
      include: {
        organization: true,
        members: { include: { user: { select: { email: true, name: true, image: true } } }, orderBy: [{ status: 'asc' }, { role: 'asc' }] },
        projectAccess: { include: { project: { select: { startupName: true, tagline: true, userId: true } } }, orderBy: { createdAt: 'desc' } },
        invitations: { orderBy: { createdAt: 'desc' } },
        activityLogs: { take: 25, orderBy: { createdAt: 'desc' }, include: { user: { select: { email: true, name: true } } } },
      },
    });
  }

  static addMember(workspaceId: string, userId: string, role: WorkspaceRole, status: MemberStatus = 'ACTIVE') {
    return prisma.workspaceMember.upsert({
      where: { workspaceId_userId: { workspaceId, userId } },
      update: { role, status, joinedAt: status === 'ACTIVE' ? new Date() : null },
      create: { workspaceId, userId, role, status, joinedAt: status === 'ACTIVE' ? new Date() : null },
    });
  }

  static updateMember(memberId: string, data: Prisma.WorkspaceMemberUpdateInput) {
    return prisma.workspaceMember.update({ where: { id: memberId }, data });
  }

  static removeMember(memberId: string) {
    return prisma.workspaceMember.update({ where: { id: memberId }, data: { status: 'REMOVED' } });
  }

  static getMember(memberId: string) {
    return prisma.workspaceMember.findUnique({ where: { id: memberId }, include: { workspace: true, user: true } });
  }

  static getMemberForUser(userId: string, workspaceId: string) {
    return prisma.workspaceMember.findFirst({ where: { userId, workspaceId, status: 'ACTIVE' } });
  }

  static shareProject(projectId: string, workspaceId: string, permission: ProjectPermission) {
    return prisma.projectAccess.upsert({
      where: { projectId_workspaceId: { projectId, workspaceId } },
      update: { permission },
      create: { projectId, workspaceId, permission },
    });
  }

  static getProjectAccess(accessId: string) {
    return prisma.projectAccess.findUnique({ where: { id: accessId }, include: { workspace: true, project: true } });
  }

  static removeProjectAccess(accessId: string) {
    return prisma.projectAccess.delete({ where: { id: accessId } });
  }
}
