import type { ActivityLog, Organization, ProjectAccess, Workspace, WorkspaceInvitation, WorkspaceMember } from '@prisma/client';

export function workspaceSlug(name: string) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120) || 'workspace';
}

export function serializeOrganization(organization: Organization) {
  return {
    ...organization,
    createdAt: organization.createdAt.toISOString(),
    updatedAt: organization.updatedAt.toISOString(),
  };
}

export function serializeWorkspace(workspace: Workspace) {
  return {
    ...workspace,
    createdAt: workspace.createdAt.toISOString(),
    updatedAt: workspace.updatedAt.toISOString(),
  };
}

export function serializeMember(member: WorkspaceMember & { user?: { email: string | null; name: string | null; image: string | null } }) {
  return {
    ...member,
    joinedAt: member.joinedAt?.toISOString() ?? null,
  };
}

export function serializeInvitation(invitation: WorkspaceInvitation) {
  return {
    ...invitation,
    expiresAt: invitation.expiresAt.toISOString(),
    acceptedAt: invitation.acceptedAt?.toISOString() ?? null,
    declinedAt: invitation.declinedAt?.toISOString() ?? null,
    createdAt: invitation.createdAt.toISOString(),
    updatedAt: invitation.updatedAt.toISOString(),
  };
}

export function serializeProjectAccess(access: ProjectAccess & { project?: { startupName: string; tagline: string; userId: string } }) {
  return {
    ...access,
    createdAt: access.createdAt.toISOString(),
  };
}

export function serializeActivity(activity: ActivityLog & { user?: { email: string | null; name: string | null } | null }) {
  return {
    ...activity,
    createdAt: activity.createdAt.toISOString(),
  };
}
