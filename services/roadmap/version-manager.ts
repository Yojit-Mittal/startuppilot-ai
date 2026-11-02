import { RoadmapRepository } from '@/repositories/roadmap-repository';
import { ExecutionRoadmapValues } from '@/lib/roadmap/validation';

export class RoadmapVersionManager {
  static async restoreVersion(projectId: string, version: number) {
    const roadmap = await RoadmapRepository.getRoadmapByVersion(projectId, version);
    if (!roadmap) {
      throw new Error('Roadmap version not found');
    }

    const data: ExecutionRoadmapValues = {
      title: roadmap.title,
      overview: roadmap.overview,
      estimatedDuration: roadmap.estimatedDuration,
      successProbability: roadmap.successProbability,
      phases: roadmap.phases.map((phase) => ({
        title: phase.title,
        description: phase.description,
        order: phase.order,
        estimatedDuration: phase.estimatedDuration,
        objectives: phase.objectives,
        successCriteria: phase.successCriteria,
        tasks: phase.tasks.map((task) => ({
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
        })),
      })),
    };

    return RoadmapRepository.createRoadmap(projectId, data, false);
  }

  static async deleteVersion(projectId: string, version: number) {
    return RoadmapRepository.deleteRoadmapVersion(projectId, version);
  }
}
