import { WorkspaceRepository } from '@/repositories/workspace-repository';
import { workspaceSlug } from '@/lib/workspace/utils';

export class OrganizationService {
  static async create(ownerId: string, input: { name: string; logoUrl?: string | null }) {
    const organization = await WorkspaceRepository.createOrganization({
      ownerId,
      name: input.name,
      slug: `${workspaceSlug(input.name)}-${crypto.randomUUID().slice(0, 8)}`,
      logoUrl: input.logoUrl,
    });
    return organization;
  }
}
