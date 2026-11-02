import { prisma } from '@/lib/prisma';

export class AdminRepository {
  static async dashboard() {
    const [
      totalUsers,
      totalOrganizations,
      activeWorkspaces,
      totalProjects,
      queuedJobs,
      failedJobs,
      reportsGenerated,
      copilotConversations,
      recentUsers,
      recentOrganizations,
      recentWorkspaces,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.organization.count(),
      prisma.workspace.count(),
      prisma.project.count({ where: { deletedAt: null } }),
      prisma.backgroundJob.count({ where: { status: { in: ['QUEUED', 'RUNNING'] } } }),
      prisma.backgroundJob.count({ where: { status: 'FAILED' } }),
      prisma.generatedReport.count(),
      prisma.copilotConversation.count(),
      prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
      prisma.organization.findMany({ orderBy: { createdAt: 'desc' }, take: 20, include: { owner: { select: { email: true, name: true } }, _count: { select: { workspaces: true } } } }),
      prisma.workspace.findMany({ orderBy: { createdAt: 'desc' }, take: 20, include: { organization: true, _count: { select: { members: true, projectAccess: true } } } }),
    ]);

    return {
      totalUsers,
      totalOrganizations,
      activeWorkspaces,
      totalProjects,
      queuedJobs,
      failedJobs,
      reportsGenerated,
      copilotConversations,
      recentUsers,
      recentOrganizations,
      recentWorkspaces,
    };
  }
}
