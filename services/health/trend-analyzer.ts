import type { HealthSnapshot } from '@prisma/client';

export class TrendAnalyzer {
  static scoreDelta(timeline: HealthSnapshot[], key: keyof Pick<HealthSnapshot, 'overallHealthScore' | 'validationScore' | 'marketScore' | 'executionScore' | 'investorReadinessScore' | 'strategyScore' | 'competitionScore'>) {
    if (timeline.length < 2) return 0;
    return timeline[timeline.length - 1][key] - timeline[timeline.length - 2][key];
  }

  static direction(delta: number) {
    if (delta > 0) return 'up' as const;
    if (delta < 0) return 'down' as const;
    return 'flat' as const;
  }

  static timeline(timeline: HealthSnapshot[]) {
    return timeline.map((snapshot) => ({
      date: snapshot.lastCalculatedAt.toISOString(),
      Overall: snapshot.overallHealthScore,
      Validation: snapshot.validationScore,
      Market: snapshot.marketScore,
      Execution: snapshot.executionScore,
      Investor: snapshot.investorReadinessScore,
      Strategy: snapshot.strategyScore,
      Competition: snapshot.competitionScore,
    }));
  }
}
