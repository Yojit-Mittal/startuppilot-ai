import type { CustomerPersona } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { PersonaValues, PersonaUpdateValues } from "@/lib/personas/validation";
import { AccessControlService } from "@/services/workspace/access-control-service";

export class PersonaRepository {
  // ── Read ────────────────────────────────────────────────────────────────────

  static async getAllForProject(projectId: string): Promise<CustomerPersona[]> {
    return prisma.customerPersona.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
    });
  }

  static async getByVersion(projectId: string, analysisVersion: number): Promise<CustomerPersona[]> {
    return prisma.customerPersona.findMany({
      where: { projectId, analysisVersion },
      orderBy: { personaName: "asc" },
    });
  }

  static async getLatestVersion(projectId: string): Promise<number> {
    const latest = await prisma.customerPersona.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
      select: { analysisVersion: true },
    });
    return latest?.analysisVersion ?? 0;
  }

  static async getNextVersion(projectId: string): Promise<number> {
    return (await this.getLatestVersion(projectId)) + 1;
  }

  static async getVersionHistory(projectId: string): Promise<number[]> {
    const rows = await prisma.customerPersona.findMany({
      where: { projectId },
      distinct: ["analysisVersion"],
      orderBy: { analysisVersion: "desc" },
      select: { analysisVersion: true },
    });
    return rows.map((r) => r.analysisVersion);
  }

  static async findById(id: string): Promise<CustomerPersona | null> {
    return prisma.customerPersona.findUnique({ where: { id } });
  }

  // ── Write ───────────────────────────────────────────────────────────────────

  static async createMany(
    projectId: string,
    analysisVersion: number,
    personas: PersonaValues[],
    generatedByAI: boolean
  ): Promise<CustomerPersona[]> {
    await prisma.customerPersona.createMany({
      data: personas.map((p) => ({
        projectId,
        analysisVersion,
        generatedByAI,
        ...p,
      })),
    });
    return this.getByVersion(projectId, analysisVersion);
  }

  static async updateById(id: string, data: PersonaUpdateValues): Promise<CustomerPersona | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    return prisma.customerPersona.update({
      where: { id },
      data: { ...data, generatedByAI: false },
    });
  }

  static async deleteById(id: string): Promise<CustomerPersona | null> {
    const existing = await this.findById(id);
    if (!existing) return null;
    return prisma.customerPersona.delete({ where: { id } });
  }

  static async duplicate(id: string, analysisVersion: number): Promise<CustomerPersona | null> {
    const source = await this.findById(id);
    if (!source) return null;

    const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = source;

    return prisma.customerPersona.create({
      data: {
        ...rest,
        personaName: `${rest.personaName} (Copy)`,
        analysisVersion,
        generatedByAI: false,
      },
    });
  }

  static async restoreVersion(
    projectId: string,
    fromVersion: number
  ): Promise<CustomerPersona[]> {
    const sources = await this.getByVersion(projectId, fromVersion);
    if (sources.length === 0) return [];

    const nextVersion = await this.getNextVersion(projectId);

    await prisma.customerPersona.createMany({
      data: sources.map(({ id: _id, createdAt: _ca, updatedAt: _ua, ...rest }) => ({
        ...rest,
        projectId,
        analysisVersion: nextVersion,
        generatedByAI: false,
      })),
    });

    return this.getByVersion(projectId, nextVersion);
  }

  static async deleteVersion(projectId: string, analysisVersion: number): Promise<number> {
    const result = await prisma.customerPersona.deleteMany({
      where: { projectId, analysisVersion },
    });
    return result.count;
  }

  static async verifyOwnership(personaId: string, userId: string): Promise<CustomerPersona | null> {
    return prisma.customerPersona.findFirst({
      where: {
        id: personaId,
        project: AccessControlService.projectAccessWhere(userId, "WRITE"),
      },
    });
  }
}
