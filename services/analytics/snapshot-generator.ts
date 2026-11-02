import type { RoadmapTask } from '@prisma/client';
import { clampScore } from '@/lib/health/utils';
import { AnalyticsRepository, type AnalyticsProjectData } from '@/repositories/analytics-repository';
import { HealthCalculator } from '@/services/health/health-calculator';

export class SnapshotGenerator {
  static async create(projectId: string) {
    const data = await AnalyticsRepository.collectProjectData(projectId);
    const snapshot = this.fromData(data);
    return AnalyticsRepository.createSnapshot(projectId, snapshot);
  }

  static fromData(data: AnalyticsProjectData) {
    const healthLikeData = {
      ...data,
      healthSnapshots: [],
    };
    const { scores } = HealthCalculator.calculate(healthLikeData);
    const roadmapCompletion = this.roadmapCompletion(data.executionRoadmaps[0]?.phases.flatMap((phase) => phase.tasks) ?? []);

    return {
      overallHealthScore: scores.overallHealthScore,
      validationScore: scores.validationScore,
      marketScore: scores.marketScore,
      competitionScore: scores.competitionScore,
      executionScore: scores.executionScore,
      investorReadinessScore: scores.investorReadinessScore,
      projectCompleteness: scores.projectCompletenessScore,
      reportCount: data.generatedReports.length,
      analysisCount: this.analysisCount(data),
      roadmapCompletion,
    };
  }

  private static roadmapCompletion(tasks: RoadmapTask[]) {
    if (!tasks.length) return 0;
    return clampScore((tasks.filter((task) => task.status === 'Done').length / tasks.length) * 100);
  }

  private static analysisCount(data: AnalyticsProjectData) {
    return (
      data.analyses.length +
      data.leanCanvases.length +
      new Set(data.personas.map((persona) => persona.analysisVersion)).size +
      data.competitorAnalyses.length +
      data.strategicAnalyses.length +
      data.marketOpportunityAnalyses.length +
      data.executionRoadmaps.length
    );
  }
}
