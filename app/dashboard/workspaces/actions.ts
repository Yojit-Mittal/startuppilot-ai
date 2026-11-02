'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth/session';
import {
  changeRoleSchema,
  createOrganizationSchema,
  createWorkspaceSchema,
  invitationActionSchema,
  inviteMemberSchema,
  removeProjectAccessSchema,
  shareProjectSchema,
  transferOwnershipSchema,
  updateWorkspaceSchema,
  workspaceIdSchema,
  workspaceSearchSchema,
} from '@/lib/workspace/validation';
import {
  serializeActivity,
  serializeInvitation,
  serializeMember,
  serializeOrganization,
  serializeProjectAccess,
  serializeWorkspace,
} from '@/lib/workspace/utils';
import { InvitationRepository } from '@/repositories/invitation-repository';
import { ProjectRepository } from '@/repositories/project-repository';
import { WorkspaceRepository } from '@/repositories/workspace-repository';
import { InvitationService, OrganizationService, PermissionService, WorkspaceService } from '@/services/workspace';

function authSnapshot(user: Awaited<ReturnType<typeof requireAuth>>) {
  const metadata = user.user_metadata ?? {};
  return {
    id: user.id,
    email: user.email,
    name: typeof metadata.full_name === 'string' ? metadata.full_name : typeof metadata.name === 'string' ? metadata.name : null,
    image: typeof metadata.avatar_url === 'string' ? metadata.avatar_url : null,
  };
}

async function currentUser() {
  const user = await requireAuth('/dashboard/workspaces');
  await ProjectRepository.ensureUser(authSnapshot(user));
  return user;
}

export async function createOrganization(input: unknown) {
  try {
    const user = await currentUser();
    const request = createOrganizationSchema.parse(input);
    const organization = await OrganizationService.create(user.id, request);
    revalidateWorkspaceRoutes();
    return { success: true as const, data: serializeOrganization(organization) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to create organization' };
  }
}

export async function createWorkspace(input: unknown) {
  try {
    const user = await currentUser();
    const request = createWorkspaceSchema.parse(input);
    const workspace = await WorkspaceService.create(user.id, request);
    revalidateWorkspaceRoutes(workspace.id);
    return { success: true as const, data: serializeWorkspace(workspace) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to create workspace' };
  }
}

export async function updateWorkspace(input: unknown) {
  try {
    const user = await currentUser();
    const request = updateWorkspaceSchema.parse(input);
    const workspace = await WorkspaceService.update(user.id, request.workspaceId, request);
    revalidateWorkspaceRoutes(workspace.id);
    return { success: true as const, data: serializeWorkspace(workspace) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to update workspace' };
  }
}

export async function deleteWorkspace(workspaceId: string) {
  try {
    const user = await currentUser();
    const parsed = workspaceIdSchema.parse(workspaceId);
    await WorkspaceService.delete(user.id, parsed);
    revalidateWorkspaceRoutes(parsed);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to delete workspace' };
  }
}

export async function inviteMember(input: unknown) {
  try {
    const user = await currentUser();
    const request = inviteMemberSchema.parse(input);
    const invitation = await InvitationService.invite(user.id, request);
    revalidateWorkspaceRoutes(request.workspaceId);
    return { success: true as const, data: serializeInvitation(invitation) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to invite member' };
  }
}

export async function acceptInvitation(input: unknown) {
  try {
    const user = await currentUser();
    const request = invitationActionSchema.parse(input);
    const invitation = await InvitationService.accept(user.id, user.email, request.invitationId);
    revalidateWorkspaceRoutes(invitation.workspaceId);
    return { success: true as const, data: serializeInvitation(invitation) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to accept invitation' };
  }
}

export async function declineInvitation(input: unknown) {
  try {
    const user = await currentUser();
    const request = invitationActionSchema.parse(input);
    const invitation = await InvitationService.decline(user.id, user.email, request.invitationId);
    revalidateWorkspaceRoutes(invitation.workspaceId);
    return { success: true as const, data: serializeInvitation(invitation) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to decline invitation' };
  }
}

export async function resendInvitation(input: unknown) {
  try {
    const user = await currentUser();
    const request = invitationActionSchema.parse(input);
    const invitation = await InvitationService.resend(user.id, request.invitationId);
    revalidateWorkspaceRoutes(invitation.workspaceId);
    return { success: true as const, data: serializeInvitation(invitation) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to resend invitation' };
  }
}

export async function cancelInvitation(input: unknown) {
  try {
    const user = await currentUser();
    const request = invitationActionSchema.parse(input);
    const invitation = await InvitationService.cancel(user.id, request.invitationId);
    revalidateWorkspaceRoutes(invitation.workspaceId);
    return { success: true as const, data: serializeInvitation(invitation) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to cancel invitation' };
  }
}

export async function removeMember(memberId: string) {
  try {
    const user = await currentUser();
    const member = await PermissionService.removeMember(user.id, memberId);
    revalidateWorkspaceRoutes(member.workspaceId);
    return { success: true as const, data: serializeMember(member) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to remove member' };
  }
}

export async function changeRole(input: unknown) {
  try {
    const user = await currentUser();
    const request = changeRoleSchema.parse(input);
    const member = await PermissionService.changeRole(user.id, request.memberId, request.role);
    revalidateWorkspaceRoutes(member.workspaceId);
    return { success: true as const, data: serializeMember(member) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to change role' };
  }
}

export async function shareProject(input: unknown) {
  try {
    const user = await currentUser();
    const request = shareProjectSchema.parse(input);
    const access = await PermissionService.shareProject(user.id, request);
    revalidateWorkspaceRoutes(request.workspaceId);
    revalidatePath(`/dashboard/projects/${request.projectId}`);
    return { success: true as const, data: serializeProjectAccess(access) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to share project' };
  }
}

export async function removeProjectAccess(input: unknown) {
  try {
    const user = await currentUser();
    const request = removeProjectAccessSchema.parse(input);
    const access = await PermissionService.removeProjectAccess(user.id, request.accessId);
    revalidateWorkspaceRoutes(access.workspaceId);
    revalidatePath(`/dashboard/projects/${access.projectId}`);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to remove project access' };
  }
}

export async function transferOwnership(input: unknown) {
  try {
    const user = await currentUser();
    const request = transferOwnershipSchema.parse(input);
    const project = await PermissionService.transferOwnership(user.id, request.projectId, request.newOwnerId);
    revalidatePath('/dashboard/projects');
    revalidatePath(`/dashboard/projects/${project.id}`);
    return { success: true as const, data: { id: project.id, userId: project.userId } };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to transfer ownership' };
  }
}

export async function getOrganizations() {
  const user = await currentUser();
  const organizations = await WorkspaceRepository.listOrganizations(user.id);
  return organizations.map((organization) => ({
    ...serializeOrganization(organization),
    workspaces: organization.workspaces.map(serializeWorkspace),
  }));
}

export async function getWorkspaces(input?: unknown) {
  const user = await currentUser();
  const request = workspaceSearchSchema.parse(input ?? {});
  const workspaces = await WorkspaceService.list(user.id, request.search);
  return workspaces.map((workspace) => ({
    ...serializeWorkspace(workspace),
    organization: serializeOrganization(workspace.organization),
    members: workspace.members.map(serializeMember),
    projectAccess: workspace.projectAccess.map(serializeProjectAccess),
  }));
}

export async function getWorkspace(workspaceId: string) {
  const user = await currentUser();
  const parsed = workspaceIdSchema.parse(workspaceId);
  const workspace = await WorkspaceService.dashboard(user.id, parsed);
  if (!workspace) return null;
  return {
    ...serializeWorkspace(workspace),
    organization: serializeOrganization(workspace.organization),
    members: workspace.members.map(serializeMember),
    projectAccess: workspace.projectAccess.map(serializeProjectAccess),
    invitations: workspace.invitations.map(serializeInvitation),
    activityLogs: workspace.activityLogs.map(serializeActivity),
  };
}

export async function getMyInvitations() {
  const user = await currentUser();
  const invitations = await InvitationRepository.listForUser(user.id, user.email);
  return invitations.map((invitation) => ({
    ...serializeInvitation(invitation),
    workspace: {
      ...serializeWorkspace(invitation.workspace),
      organization: serializeOrganization(invitation.workspace.organization),
    },
  }));
}

function revalidateWorkspaceRoutes(workspaceId?: string) {
  revalidatePath('/dashboard/organizations');
  revalidatePath('/dashboard/workspaces');
  revalidatePath('/dashboard/invitations');
  if (workspaceId) {
    revalidatePath(`/dashboard/workspaces/${workspaceId}/settings`);
    revalidatePath(`/dashboard/workspaces/${workspaceId}/members`);
  }
}
