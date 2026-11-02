import type { AnalyticsSnapshot } from '@prisma/client';

export class BenchmarkService {
  static bestArea(snapshot: AnalyticsSnapshot) {
    const areas = this.areas(snapshot);
    return areas.sort((a, b) => b.score - a.score)[0];
  }

  static weakestArea(snapshot: AnalyticsSnapshot) {
    const areas = this.areas(snapshot);
    return areas.sort((a, b) => a.score - b.score)[0];
  }

  static previousSnapshot(snapshots: AnalyticsSnapshot[]) {
    return snapshots.length > 1 ? snapshots[snapshots.length - 2] : null;
  }

  static areas(snapshot: AnalyticsSnapshot) {
    return [
      { area: 'Validation', score: snapshot.validationScore },
      { area: 'Market', score: snapshot.marketScore },
      { area: 'Competition', score: snapshot.competitionScore },
      { area: 'Execution', score: snapshot.executionScore },
      { area: 'Investor', score: snapshot.investorReadinessScore },
      { area: 'Completeness', score: snapshot.projectCompleteness },
    ];
  }
}
