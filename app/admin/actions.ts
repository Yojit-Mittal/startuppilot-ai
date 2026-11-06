'use server';

import { notFound } from 'next/navigation';
import type { User } from '@prisma/client';
import { requireAuth } from '@/lib/auth/session';
import { AdminService } from '@/services/admin/admin-service';
import { DiagnosticsService, HealthService, LoggingService, MonitoringService, PerformanceService } from '@/services/system';

export async function requirePlatformAdmin() {
  const user = await requireAuth('/admin');
  if (!(await AdminService.isAdmin(user.id))) notFound();
  return user;
}

export async function getAdminDashboard() {
  const user = await requirePlatformAdmin();
  await AdminService.requireAdmin(user.id);
  const dashboard = await AdminService.dashboard();
  return {
    ...dashboard,
    recentUsers: dashboard.recentUsers.map((userRow: User) => ({
      ...userRow,
      createdAt: userRow.createdAt.toISOString(),
      updatedAt: userRow.updatedAt.toISOString(),
    })),
    recentOrganizations: dashboard.recentOrganizations.map((organization) => ({
      ...organization,
      createdAt: organization.createdAt.toISOString(),
      updatedAt: organization.updatedAt.toISOString(),
    })),
    recentWorkspaces: dashboard.recentWorkspaces.map((workspace) => ({
      ...workspace,
      createdAt: workspace.createdAt.toISOString(),
      updatedAt: workspace.updatedAt.toISOString(),
      organization: {
        ...workspace.organization,
        createdAt: workspace.organization.createdAt.toISOString(),
        updatedAt: workspace.organization.updatedAt.toISOString(),
      },
    })),
  };
}

export async function getSystemHealth() {
  await requirePlatformAdmin();
  return PerformanceService.measure('server_action', () => HealthService.getSystemHealth());
}

export async function runDiagnostics() {
  await requirePlatformAdmin();
  return PerformanceService.measure('server_action', () => DiagnosticsService.runDiagnostics());
}

export async function getPerformanceMetrics() {
  await requirePlatformAdmin();
  return PerformanceService.measure('server_action', () => MonitoringService.getPerformanceMetrics());
}

export async function getApplicationLogs() {
  await requirePlatformAdmin();
  LoggingService.info('audit', 'Application logs viewed');
  return PerformanceService.measure('server_action', async () => MonitoringService.getApplicationLogs());
}
