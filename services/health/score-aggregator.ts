import { clampScore } from '@/lib/health/utils';

export const HEALTH_WEIGHTS = {
  startupAnalysis: 0.25,
  strategicAnalysis: 0.20,
  marketOpportunity: 0.15,
  investorReadiness: 0.20,
  executionRoadmap: 0.10,
  projectCompleteness: 0.10,
} as const;

export type HealthScores = {
  overallHealthScore: number;
  validationScore: number;
  marketScore: number;
  competitionScore: number;
  executionScore: number;
  investorReadinessScore: number;
  strategyScore: number;
  projectCompletenessScore: number;
};

export class ScoreAggregator {
  static weightedOverall(scores: Omit<HealthScores, 'overallHealthScore' | 'competitionScore'>) {
    return clampScore(
      scores.validationScore * HEALTH_WEIGHTS.startupAnalysis +
      scores.strategyScore * HEALTH_WEIGHTS.strategicAnalysis +
      scores.marketScore * HEALTH_WEIGHTS.marketOpportunity +
      scores.investorReadinessScore * HEALTH_WEIGHTS.investorReadiness +
      scores.executionScore * HEALTH_WEIGHTS.executionRoadmap +
      scores.projectCompletenessScore * HEALTH_WEIGHTS.projectCompleteness
    );
  }

  static average(values: number[]) {
    const valid = values.filter((value) => Number.isFinite(value));
    if (!valid.length) return 0;
    return clampScore(valid.reduce((total, value) => total + value, 0) / valid.length);
  }
}
