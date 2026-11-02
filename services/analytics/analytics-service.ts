import { dateRange } from '@/lib/analytics/utils';
import type { AnalyticsExportInput, AnalyticsRangeInput } from '@/lib/analytics/validation';
import { AnalyticsRepository } from '@/repositories/analytics-repository';
import type { Prisma } from '@prisma/client';
import { BenchmarkService } from './benchmark-service';
import { AnalyticsExportService } from './export-service';
import { InsightEngine } from './insight-engine';
import { SnapshotGenerator } from './snapshot-generator';
import { TrendCalculator } from './trend-calculator';

export class AnalyticsService {
  static async createSnapshot(projectId: string, event?: { eventType: string; eventName: string; metadata?: Prisma.InputJsonValue }) {
    const snapshot = await SnapshotGenerator.create(projectId);
    if (event) await AnalyticsRepository.createEvent(projectId, event);
    return snapshot;
  }

  static async getAnalytics(projectId: string, input: AnalyticsRangeInput) {
    const range = dateRange(input);
    let snapshots = await AnalyticsRepository.getSnapshots(projectId, range.from, range.to);
    if (!snapshots.length) {
      await this.createSnapshot(projectId);
      snapshots = await AnalyticsRepository.getSnapshots(projectId, range.from, range.to);
    }

    const events = await AnalyticsRepository.getEvents(projectId, range.from, range.to);
    const current = snapshots.at(-1) ?? await AnalyticsRepository.getLatestSnapshot(projectId);
    const previous = snapshots.length > 1 ? BenchmarkService.previousSnapshot(snapshots) : null;
    const insights = current ? InsightEngine.generate(current, previous) : [];
    const best = current ? BenchmarkService.bestArea(current) : null;
    const weakest = current ? BenchmarkService.weakestArea(current) : null;

    return {
      range: { from: range.from.toISOString(), to: range.to.toISOString() },
      current: current ? serializeSnapshot(current) : null,
      previous: previous ? serializeSnapshot(previous) : null,
      kpis: current ? [
        TrendCalculator.kpi('Current Score', current.overallHealthScore, previous?.overallHealthScore ?? 0),
        TrendCalculator.kpi('Validation Trend', current.validationScore, previous?.validationScore ?? 0),
        TrendCalculator.kpi('Investor Readiness', current.investorReadinessScore, previous?.investorReadinessScore ?? 0),
        TrendCalculator.kpi('Roadmap Completion', current.roadmapCompletion, previous?.roadmapCompletion ?? 0),
        TrendCalculator.kpi('Reports Generated', current.reportCount, previous?.reportCount ?? 0),
        TrendCalculator.kpi('Analyses Completed', current.analysisCount, previous?.analysisCount ?? 0),
      ] : [],
      bestPerformingArea: best,
      weakestArea: weakest,
      chartData: TrendCalculator.chartData(snapshots),
      radarData: current ? BenchmarkService.areas(current) : [],
      pieData: current ? [
        { name: 'Complete', value: current.projectCompleteness },
        { name: 'Remaining', value: Math.max(0, 100 - current.projectCompleteness) },
      ] : [],
      activity: events.map((event) => ({
        id: event.id,
        type: event.eventType,
        name: event.eventName,
        metadata: event.metadata,
        createdAt: event.createdAt.toISOString(),
      })),
      insights,
    };
  }

  static async history(projectId: string, input: AnalyticsRangeInput) {
    const range = dateRange(input);
    const snapshots = await AnalyticsRepository.getSnapshots(projectId, range.from, range.to);
    return snapshots.map(serializeSnapshot);
  }

  static async export(projectId: string, input: AnalyticsExportInput) {
    const range = dateRange(input);
    const snapshots = await AnalyticsRepository.getSnapshots(projectId, range.from, range.to);
    const events = await AnalyticsRepository.getEvents(projectId, range.from, range.to);
    const current = snapshots.at(-1) ?? null;
    const previous = snapshots.length > 1 ? snapshots[snapshots.length - 2] : null;
    const insights = current ? InsightEngine.generate(current, previous) : [];
    if (input.format === 'PDF') return AnalyticsExportService.pdf(current, insights);
    return AnalyticsExportService.csv(snapshots, events);
  }
}

function serializeSnapshot<T extends { snapshotDate: Date; createdAt: Date }>(snapshot: T) {
  return {
    ...snapshot,
    snapshotDate: snapshot.snapshotDate.toISOString(),
    createdAt: snapshot.createdAt.toISOString(),
  };
}
