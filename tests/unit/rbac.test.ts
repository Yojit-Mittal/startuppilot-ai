import { describe, expect, it } from 'vitest';
import { AccessControlService } from '@/services/workspace/access-control-service';

describe('RBAC helpers', () => {
  it('allows only admin and owner roles to manage members', () => {
    expect(AccessControlService.canRoleManageMembers('OWNER')).toBe(true);
    expect(AccessControlService.canRoleManageMembers('ADMIN')).toBe(true);
    expect(AccessControlService.canRoleManageMembers('EDITOR')).toBe(false);
    expect(AccessControlService.canRoleManageMembers('VIEWER')).toBe(false);
  });

  it('allows project editing for editor and above', () => {
    expect(AccessControlService.canRoleEditProjects('OWNER')).toBe(true);
    expect(AccessControlService.canRoleEditProjects('ADMIN')).toBe(true);
    expect(AccessControlService.canRoleEditProjects('EDITOR')).toBe(true);
    expect(AccessControlService.canRoleEditProjects('VIEWER')).toBe(false);
  });
});
