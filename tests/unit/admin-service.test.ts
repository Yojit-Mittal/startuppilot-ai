import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  dashboard: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: mocks.findUnique },
  },
}));

vi.mock('@/repositories/admin-repository', () => ({
  AdminRepository: { dashboard: mocks.dashboard },
}));

import { AdminService } from '@/services/admin/admin-service';

describe('AdminService', () => {
  afterEach(() => {
    delete process.env.ADMIN_USER_IDS;
    mocks.findUnique.mockReset();
    mocks.dashboard.mockReset();
  });

  it('recognizes configured administrators without querying the database', async () => {
    process.env.ADMIN_USER_IDS = ' owner-id, admin-id ';

    await expect(AdminService.isAdmin('admin-id')).resolves.toBe(true);
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('falls back to the platform-admin flag when no environment match exists', async () => {
    mocks.findUnique.mockResolvedValueOnce({ isPlatformAdmin: true });

    await expect(AdminService.isAdmin('database-admin')).resolves.toBe(true);
    expect(mocks.findUnique).toHaveBeenCalledWith({
      where: { id: 'database-admin' },
      select: { isPlatformAdmin: true },
    });

    mocks.findUnique.mockResolvedValueOnce(null);
    await expect(AdminService.isAdmin('regular-user')).resolves.toBe(false);
  });

  it('enforces administrator access and delegates dashboard data retrieval', async () => {
    process.env.ADMIN_USER_IDS = 'admin-id';
    await expect(AdminService.requireAdmin('admin-id')).resolves.toBeUndefined();
    await expect(AdminService.requireAdmin('regular-user')).rejects.toThrow('Admin access required');

    const summary = { totalUsers: 3 };
    mocks.dashboard.mockResolvedValueOnce(summary);
    await expect(AdminService.dashboard()).resolves.toBe(summary);
  });
});
