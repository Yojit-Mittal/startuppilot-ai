import { z } from 'zod';

export const workspaceRoleSchema = z.enum(['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']);
export const memberStatusSchema = z.enum(['INVITED', 'ACTIVE', 'SUSPENDED', 'REMOVED']);
export const projectPermissionSchema = z.enum(['READ', 'WRITE', 'ADMIN']);

export const createOrganizationSchema = z.object({
  name: z.string().min(2).max(120),
  logoUrl: z.string().url().max(500).optional().nullable(),
});

export const createWorkspaceSchema = z.object({
  organizationId: z.string().uuid().optional(),
  organizationName: z.string().min(2).max(120).optional(),
  name: z.string().min(2).max(120),
  description: z.string().max(1000).optional().nullable(),
});

export const updateWorkspaceSchema = z.object({
  workspaceId: z.string().uuid(),
  name: z.string().min(2).max(120),
  description: z.string().max(1000).optional().nullable(),
});

export const workspaceIdSchema = z.string().uuid();

export const inviteMemberSchema = z.object({
  workspaceId: z.string().uuid(),
  email: z.string().email().max(255),
  role: workspaceRoleSchema.exclude(['OWNER']),
});

export const invitationActionSchema = z.object({
  invitationId: z.string().uuid(),
});

export const changeRoleSchema = z.object({
  memberId: z.string().uuid(),
  role: workspaceRoleSchema.exclude(['OWNER']),
});

export const shareProjectSchema = z.object({
  projectId: z.string().uuid(),
  workspaceId: z.string().uuid(),
  permission: projectPermissionSchema,
});

export const removeProjectAccessSchema = z.object({
  accessId: z.string().uuid(),
});

export const transferOwnershipSchema = z.object({
  projectId: z.string().uuid(),
  newOwnerId: z.string().uuid(),
});

export const workspaceSearchSchema = z.object({
  search: z.string().max(120).optional(),
});

export type WorkspaceRoleInput = z.infer<typeof workspaceRoleSchema>;
export type ProjectPermissionInput = z.infer<typeof projectPermissionSchema>;
