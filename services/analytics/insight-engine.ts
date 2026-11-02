import type { AnalyticsSnapshot } from '@prisma/client';

export type AnalyticsInsight = {
  title: string;
  severity: 'Positive' | 'Warning' | 'Critical' | 'Neutral';
  detail: string;
};

export class InsightEngine {
  static generate(current: AnalyticsSnapshot, previous: AnalyticsSnapshot | null): AnalyticsInsight[] {
    const insights: AnalyticsInsight[] = [];

    if (previous && current.overallHealthScore > previous.overallHealthScore) {
      insights.push({ title: 'Project Health Improved', severity: 'Positive', detail: `Overall health increased by ${current.overallHealthScore - previous.overallHealthScore} points.` });
    }

    if (current.executionScore < 55 || current.roadmapCompletion < 50) {
      insights.push({ title: 'Execution Falling Behind', severity: 'Warning', detail: 'Roadmap progress is below the target operating range.' });
    }

    if (current.investorReadinessScore >= 75) {
      insights.push({ title: 'High Investor Readiness', severity: 'Positive', detail: 'Investor readiness is strong enough to support pitch preparation.' });
    }

    if (current.roadmapCompletion < 40) {
      insights.push({ title: 'Roadmap Incomplete', severity: 'Critical', detail: 'Roadmap completion is materially behind other readiness indicators.' });
    }

    if (previous && current.validationScore > previous.validationScore) {
      insights.push({ title: 'Market Validation Increased', severity: 'Positive', detail: `Validation improved by ${current.validationScore - previous.validationScore} points.` });
    }

    if (current.projectCompleteness < 70) {
      insights.push({ title: 'Project Data Is Incomplete', severity: 'Warning', detail: 'Complete missing analyses to improve dashboard confidence.' });
    }

    if (!insights.length) {
      insights.push({ title: 'Analytics Stable', severity: 'Neutral', detail: 'No material change detected in this period.' });
    }

    return insights;
  }
}
