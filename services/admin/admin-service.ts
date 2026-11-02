import { prisma } from '@/lib/prisma';
import { AdminRepository } from '@/repositories/admin-repository';

export class AdminService {
  static async isAdmin(userId: string) {
    const envAdmins = (process.env.ADMIN_USER_IDS ?? '').split(',').map((id) => id.trim()).filter(Boolean);
    if (envAdmins.includes(userId)) return true;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { isPlatformAdmin: true } });
    return Boolean(user?.isPlatformAdmin);
  }

  static async requireAdmin(userId: string) {
    if (!(await this.isAdmin(userId))) throw new Error('Admin access required');
  }

  static dashboard() {
    return AdminRepository.dashboard();
  }
}
