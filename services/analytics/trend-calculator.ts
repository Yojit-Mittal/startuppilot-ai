import type { AnalyticsSnapshot } from '@prisma/client';
import { percentChange } from '@/lib/analytics/utils';

export class TrendCalculator {
  static delta(current: number, previous: number) {
    return current - previous;
  }

  static direction(delta: number) {
    if (delta > 0) return 'up' as const;
    if (delta < 0) return 'down' as const;
    return 'flat' as const;
  }

  static kpi(label: string, current: number, previous: number) {
    const delta = this.delta(current, previous);
    return {
      label,
      current,
      previous,
      delta,
      change: percentChange(current, previous),
      direction: this.direction(delta),
    };
  }

  static chartData(snapshots: AnalyticsSnapshot[]) {
    return snapshots.map((snapshot) => ({
      date: snapshot.snapshotDate.toISOString(),
      Overall: snapshot.overallHealthScore,
      Validation: snapshot.validationScore,
      Market: snapshot.marketScore,
      Competition: snapshot.competitionScore,
      Execution: snapshot.executionScore,
      Investor: snapshot.investorReadinessScore,
      Completeness: snapshot.projectCompleteness,
      Roadmap: snapshot.roadmapCompletion,
    }));
  }
}
