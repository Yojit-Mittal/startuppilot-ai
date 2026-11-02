import { prisma } from '@/lib/prisma';
import type { Prisma, ReportFileFormat, ReportStatus, ReportType } from '@prisma/client';

type CreateReportInput = {
  title: string;
  reportType: ReportType;
  description: string;
  fileFormat: ReportFileFormat;
  status?: ReportStatus;
  snapshot: Prisma.InputJsonValue;
};

export class ReportRepository {
  static async create(projectId: string, data: CreateReportInput) {
    return prisma.generatedReport.create({ data: { ...data, projectId } });
  }

  static async list(projectId: string) {
    return prisma.generatedReport.findMany({ where: { projectId }, orderBy: { generatedAt: 'desc' } });
  }

  static async findForProject(id: string, projectId: string) {
    return prisma.generatedReport.findFirst({ where: { id, projectId } });
  }

  static async delete(id: string, projectId: string) {
    return prisma.generatedReport.deleteMany({ where: { id, projectId } });
  }
}
