import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { ExecutionRoadmapValues } from '@/lib/roadmap/validation';
import { FullRoadmap } from '@/lib/roadmap/utils';

export class RoadmapRepository {
  static async getLatestRoadmap(projectId: string): Promise<FullRoadmap | null> {
    return prisma.executionRoadmap.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: 'desc' },
      include: {
        phases: {
          include: { tasks: { orderBy: { order: 'asc' } } },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  static async getRoadmapByVersion(projectId: string, version: number): Promise<FullRoadmap | null> {
    return prisma.executionRoadmap.findUnique({
      where: {
        projectId_analysisVersion: {
          projectId,
          analysisVersion: version,
        },
      },
      include: {
        phases: {
          include: { tasks: { orderBy: { order: 'asc' } } },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  static async getVersionHistory(projectId: string) {
    return prisma.executionRoadmap.findMany({
      where: { projectId },
      select: {
        analysisVersion: true,
        createdAt: true,
        generatedByAI: true,
      },
      orderBy: { analysisVersion: 'desc' },
    });
  }

  static async createRoadmap(
    projectId: string,
    data: ExecutionRoadmapValues,
    generatedByAI: boolean
  ): Promise<FullRoadmap> {
    return prisma.$transaction(async (tx) => {
      const latest = await tx.executionRoadmap.findFirst({
        where: { projectId },
        orderBy: { analysisVersion: 'desc' },
        select: { analysisVersion: true },
      });

      const nextVersion = (latest?.analysisVersion || 0) + 1;

      return tx.executionRoadmap.create({
        data: {
          projectId,
          analysisVersion: nextVersion,
          title: data.title,
          overview: data.overview,
          estimatedDuration: data.estimatedDuration,
          successProbability: data.successProbability,
          generatedByAI,
          phases: {
            create: data.phases.map((phase) => ({
              title: phase.title,
              description: phase.description,
              order: phase.order,
              estimatedDuration: phase.estimatedDuration,
              objectives: phase.objectives,
              successCriteria: phase.successCriteria,
              tasks: {
                create: phase.tasks.map((task, taskIndex) => ({
                  title: task.title,
                  description: task.description,
                  priority: task.priority,
                  status: task.status,
                  estimatedHours: task.estimatedHours,
                  owner: task.owner,
                  dependencies: task.dependencies,
                  deliverables: task.deliverables,
                  successCriteria: task.successCriteria,
                  riskLevel: task.riskLevel,
                  kpi: task.kpi,
                  dueDate: task.dueDate,
                  order: task.order ?? taskIndex,
                })),
              },
            })),
          },
        },
        include: {
          phases: {
            include: { tasks: { orderBy: { order: 'asc' } } },
            orderBy: { order: 'asc' },
          },
        },
      });
    });
  }

  static async updateRoadmap(id: string, data: Prisma.ExecutionRoadmapUpdateInput) {
    return prisma.executionRoadmap.update({
      where: { id },
      data,
    });
  }

  static async updatePhase(id: string, data: Prisma.RoadmapPhaseUpdateInput) {
    return prisma.roadmapPhase.update({
      where: { id },
      data,
    });
  }

  static async updateTask(id: string, data: Prisma.RoadmapTaskUpdateInput) {
    return prisma.roadmapTask.update({
      where: { id },
      data,
    });
  }

  static async reorderTasks(phaseId: string, orderedTaskIds: string[]) {
    return prisma.$transaction(
      orderedTaskIds.map((id, order) =>
        prisma.roadmapTask.updateMany({ where: { id, phaseId }, data: { order } })
      )
    );
  }

  static async getTaskIdsForPhase(phaseId: string) {
    const tasks = await prisma.roadmapTask.findMany({ where: { phaseId }, select: { id: true } });
    return tasks.map((task) => task.id);
  }

  static async taskBelongsToProject(taskId: string, projectId: string) {
    return prisma.roadmapTask.findFirst({
      where: { id: taskId, phase: { roadmap: { projectId } } },
      select: { id: true },
    });
  }

  static async phaseBelongsToProject(phaseId: string, projectId: string) {
    return prisma.roadmapPhase.findFirst({
      where: { id: phaseId, roadmap: { projectId } },
      select: { id: true },
    });
  }

  static async roadmapBelongsToProject(roadmapId: string, projectId: string) {
    return prisma.executionRoadmap.findFirst({ where: { id: roadmapId, projectId }, select: { id: true } });
  }

  static async deleteRoadmapVersion(projectId: string, version: number) {
    return prisma.executionRoadmap.delete({
      where: {
        projectId_analysisVersion: {
          projectId,
          analysisVersion: version,
        },
      },
    });
  }
}
