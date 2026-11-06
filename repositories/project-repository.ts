import type { Prisma, Project, ProjectPermission, User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSlug } from "@/lib/projects/utils";
import type { ProjectFormValues, ProjectListQueryValues } from "@/lib/projects/validation";
import { INDUSTRIES } from "@/lib/projects/constants";
import { AccessControlService } from "@/services/workspace/access-control-service";

export type ProjectListResult = {
  projects: Project[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type DashboardProjectOverview = {
  recentProjects: Project[];
  activeProjectCount: number;
  favoriteProjectCount: number;
  archivedProjectCount: number;
};

type AuthUserSnapshot = {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
};

export class ProjectRepository {
  static async ensureUser(user: AuthUserSnapshot): Promise<User> {
    return prisma.user.upsert({
      where: { id: user.id },
      update: {
        email: user.email ?? null,
        name: user.name ?? null,
        image: user.image ?? null,
      },
      create: {
        id: user.id,
        email: user.email ?? null,
        name: user.name ?? null,
        image: user.image ?? null,
      },
    });
  }

  static async findNameConflict(userId: string, startupName: string, excludeId?: string) {
    return prisma.project.findFirst({
      where: {
        userId,
        startupName: {
          equals: startupName,
          mode: "insensitive",
        },
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  static async list(userId: string, query: ProjectListQueryValues): Promise<ProjectListResult> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 12;
    const where = this.buildWhere(userId, query);
    const orderBy = this.buildOrderBy(query.sort);

    const [projects, total] = await prisma.$transaction([
      prisma.project.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.project.count({ where }),
    ]);

    return {
      projects,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  static async dashboardOverview(userId: string): Promise<DashboardProjectOverview> {
    const activeWhere = this.buildWhere(userId, { visibility: "active" });
    const favoriteWhere = this.buildWhere(userId, { visibility: "active", favorite: true });
    const archivedWhere = this.buildWhere(userId, { visibility: "archived" });

    const [recentProjects, activeProjectCount, favoriteProjectCount, archivedProjectCount] =
      await prisma.$transaction([
        prisma.project.findMany({
          where: activeWhere,
          orderBy: this.buildOrderBy("updated"),
          take: 6,
        }),
        prisma.project.count({ where: activeWhere }),
        prisma.project.count({ where: favoriteWhere }),
        prisma.project.count({ where: archivedWhere }),
      ]);

    return { recentProjects, activeProjectCount, favoriteProjectCount, archivedProjectCount };
  }

  static async findByIdForUser(
    userId: string,
    projectId: string,
    permission: ProjectPermission = "READ"
  ) {
    return prisma.project.findFirst({
      where: {
        id: projectId,
        ...AccessControlService.projectAccessWhere(userId, permission),
      },
    });
  }

  static async create(userId: string, data: ProjectFormValues) {
    const slug = createSlug(data.startupName);

    return prisma.project.create({
      data: {
        userId,
        startupName: data.startupName,
        slug,
        tagline: data.tagline,
        description: data.description,
        industry: data.industry,
        country: data.country,
        startupStage: data.startupStage,
        status: "Draft",
        website: data.website ?? null,
      },
    });
  }

  static async update(userId: string, projectId: string, data: ProjectFormValues) {
    const existing = await this.findByIdForUser(userId, projectId, "WRITE");
    if (!existing) return null;

    return prisma.project.update({
      where: { id: existing.id },
      data: {
        startupName: data.startupName,
        slug: createSlug(data.startupName),
        tagline: data.tagline,
        description: data.description,
        industry: data.industry,
        country: data.country,
        startupStage: data.startupStage,
        website: data.website ?? null,
      },
    });
  }

  static async softDelete(userId: string, projectId: string) {
    const existing = await this.findByIdForUser(userId, projectId, "ADMIN");
    if (!existing) return null;

    return prisma.project.update({
      where: { id: existing.id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  static async restore(userId: string, projectId: string) {
    const existing = await this.findByIdForUser(userId, projectId, "ADMIN");
    if (!existing) return null;

    return prisma.project.update({
      where: { id: existing.id },
      data: {
        deletedAt: null,
        isArchived: false,
        status: existing.status === "Archived" ? "Active" : existing.status,
      },
    });
  }

  static async setArchived(userId: string, projectId: string, archived: boolean) {
    const existing = await this.findByIdForUser(userId, projectId, "ADMIN");
    if (!existing) return null;

    return prisma.project.update({
      where: { id: existing.id },
      data: {
        isArchived: archived,
        status: archived ? "Archived" : "Active",
      },
    });
  }

  static async setFavorite(userId: string, projectId: string, favorite: boolean) {
    const existing = await this.findByIdForUser(userId, projectId, "ADMIN");
    if (!existing) return null;

    return prisma.project.update({
      where: { id: existing.id },
      data: {
        isFavorite: favorite,
      },
    });
  }

  private static buildWhere(
    userId: string,
    query: ProjectListQueryValues
  ): Prisma.ProjectWhereInput {
    const and: Prisma.ProjectWhereInput[] = [
      AccessControlService.projectAccessWhere(userId, "READ"),
    ];
    const visibility = query.visibility ?? "active";

    if (visibility === "active") {
      and.push({ deletedAt: null, isArchived: false });
    }

    if (visibility === "archived") {
      and.push({ deletedAt: null, isArchived: true });
    }

    if (visibility === "deleted") {
      and.push({ deletedAt: { not: null } });
    }

    if (query.favorite) {
      and.push({ isFavorite: true });
    }

    if (query.industry) {
      and.push({ industry: query.industry });
    }

    if (query.startupStage) {
      and.push({ startupStage: query.startupStage });
    }

    if (query.status) {
      and.push({ status: query.status });
    }

    if (query.search) {
      const matchingIndustry = INDUSTRIES.find(
        (industry) => industry.toLowerCase() === query.search?.toLowerCase().replace(/\s+/g, "")
      );

      and.push({
        OR: [
          { startupName: { contains: query.search, mode: "insensitive" } },
          { country: { contains: query.search, mode: "insensitive" } },
          ...(matchingIndustry ? [{ industry: matchingIndustry }] : []),
        ],
      });
    }

    return { AND: and };
  }

  private static buildOrderBy(
    sort?: ProjectListQueryValues["sort"]
  ): Prisma.ProjectOrderByWithRelationInput[] {
    if (sort === "oldest") return [{ createdAt: "asc" }];
    if (sort === "alphabetical") return [{ startupName: "asc" }];
    if (sort === "updated") return [{ updatedAt: "desc" }];

    return [{ isFavorite: "desc" }, { createdAt: "desc" }];
  }

  static async transferOwnership(userId: string, projectId: string, newOwnerId: string) {
    const existing = await prisma.project.findFirst({ where: { id: projectId, userId } });
    if (!existing) return null;
    return prisma.project.update({ where: { id: existing.id }, data: { userId: newOwnerId } });
  }
}
