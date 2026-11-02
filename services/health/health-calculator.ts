import type { HealthSnapshot, RoadmapTask } from '@prisma/client';
import { clampScore, riskLevelFromScore, scoreTone } from '@/lib/health/utils';
import { HealthRepository, type HealthProjectData } from '@/repositories/health-repository';
import { InsightGenerator } from './insight-generator';
import { RecommendationEngine } from './recommendation-engine';
import { ScoreAggregator, type HealthScores } from './score-aggregator';
import { TrendAnalyzer } from './trend-analyzer';
import type { CompletionItem, DecisionCenter } from './types';

type ScoreBreakdown = {
  scores: HealthScores;
  completion: CompletionItem[];
};

export class HealthCalculator {
  static async refreshProjectHealth(projectId: string) {
    const data = await HealthRepository.collectProjectHealthData(projectId);
    const { scores } = this.calculate(data);
    return HealthRepository.createSnapshot(projectId, {
      overallHealthScore: scores.overallHealthScore,
      validationScore: scores.validationScore,
      marketScore: scores.marketScore,
      competitionScore: scores.competitionScore,
      executionScore: scores.executionScore,
      investorReadinessScore: scores.investorReadinessScore,
      strategyScore: scores.strategyScore,
    });
  }

  static async getDashboard(projectId: string) {
    let data = await HealthRepository.collectProjectHealthData(projectId);
    let timeline = [...data.healthSnapshots].reverse();
    const latestSnapshot = timeline.at(-1);
    const latestContentDate = this.latestContentDate(data);

    if (!latestSnapshot || latestSnapshot.lastCalculatedAt.getTime() < latestContentDate.getTime()) {
      await this.refreshProjectHealth(projectId);
      data = await HealthRepository.collectProjectHealthData(projectId);
      timeline = [...data.healthSnapshots].reverse();
    }

    const breakdown = this.calculate(data);
    const current = timeline.at(-1) ?? this.snapshotFromScores(projectId, breakdown.scores);
    const previous = timeline.length > 1 ? timeline[timeline.length - 2] : null;
    const insights = InsightGenerator.generate(breakdown.scores, breakdown.completion);
    const decisions = this.decisionCenter(data, breakdown.scores, insights, breakdown.completion);

    return {
      project: {
        id: data.id,
        startupName: data.startupName,
        tagline: data.tagline,
        industry: data.industry,
        country: data.country,
        startupStage: data.startupStage,
      },
      snapshot: this.serializeSnapshot(current),
      scores: breakdown.scores,
      status: {
        startupReadiness: scoreTone(breakdown.scores.overallHealthScore),
        investmentReadiness: scoreTone(breakdown.scores.investorReadinessScore),
        executionProgress: `${breakdown.scores.executionScore}%`,
        marketReadiness: scoreTone(breakdown.scores.marketScore),
        riskLevel: riskLevelFromScore(breakdown.scores.overallHealthScore),
        growthPotential: scoreTone(ScoreAggregator.average([breakdown.scores.marketScore, breakdown.scores.strategyScore, breakdown.scores.executionScore])),
      },
      radarData: [
        { area: 'Validation', score: breakdown.scores.validationScore },
        { area: 'Market', score: breakdown.scores.marketScore },
        { area: 'Competition', score: breakdown.scores.competitionScore },
        { area: 'Strategy', score: breakdown.scores.strategyScore },
        { area: 'Investor', score: breakdown.scores.investorReadinessScore },
        { area: 'Execution', score: breakdown.scores.executionScore },
      ],
      trendCards: [
        this.trendCard('Overall health', timeline, 'overallHealthScore'),
        this.trendCard('Validation', timeline, 'validationScore'),
        this.trendCard('Market readiness', timeline, 'marketScore'),
        this.trendCard('Execution', timeline, 'executionScore'),
      ],
      timeline: TrendAnalyzer.timeline(timeline),
      riskHeatmap: this.riskHeatmap(data, breakdown.scores),
      completion: {
        items: breakdown.completion,
        percentage: breakdown.scores.projectCompletenessScore,
      },
      insights,
      decisions,
      activity: this.activity(data),
      generatedAt: new Date().toISOString(),
      previousSnapshot: previous ? this.serializeSnapshot(previous) : null,
    };
  }

  static calculate(data: HealthProjectData): ScoreBreakdown {
    const analysis = data.analyses[0] ?? null;
    const canvas = data.leanCanvases[0] ?? null;
    const latestPersonaVersion = data.personas[0]?.analysisVersion;
    const latestPersonas = latestPersonaVersion ? data.personas.filter((persona) => persona.analysisVersion === latestPersonaVersion) : [];
    const competitors = data.competitorAnalyses[0] ?? null;
    const strategy = data.strategicAnalyses[0] ?? null;
    const market = data.marketOpportunityAnalyses[0] ?? null;
    const roadmap = data.executionRoadmaps[0] ?? null;

    const completion = this.completionItems(data);
    const projectCompletenessScore = clampScore(completion.reduce((total, item) => total + (item.completed ? item.weight : 0), 0));
    const validationScore = analysis ? ScoreAggregator.average([analysis.overallScore, analysis.confidenceScore, canvas ? 80 : 45, latestPersonas.length ? 80 : 45]) : 0;
    const marketScore = market?.investorReadiness
      ? ScoreAggregator.average([market.investorReadiness.marketScore, market.marketOpportunity ? 80 : 45, market.goToMarket ? 75 : 45])
      : market?.marketOpportunity ? 65 : 0;
    const investorReadinessScore = market?.investorReadiness?.overallScore ?? 0;
    const strategyScore = strategy
      ? ScoreAggregator.average([
          strategy.swot ? 75 : 35,
          strategy.businessModel ? 75 : 35,
          strategy.porterForces ? 75 : 35,
          strategy.pestel ? 75 : 35,
        ])
      : 0;
    const competitionScore = competitors ? this.competitionScore(competitors.competitors) : 0;
    const executionScore = roadmap ? this.executionScore(roadmap.phases.flatMap((phase) => phase.tasks)) : 0;

    const baseScores = {
      validationScore: clampScore(validationScore),
      marketScore: clampScore(marketScore),
      investorReadinessScore: clampScore(investorReadinessScore),
      strategyScore: clampScore(strategyScore),
      executionScore: clampScore(executionScore),
      projectCompletenessScore,
    };

    return {
      scores: {
        ...baseScores,
        competitionScore,
        overallHealthScore: ScoreAggregator.weightedOverall(baseScores),
      },
      completion,
    };
  }

  private static completionItems(data: HealthProjectData): CompletionItem[] {
    const latestPersonaVersion = data.personas[0]?.analysisVersion;
    const latestPersonas = latestPersonaVersion ? data.personas.filter((persona) => persona.analysisVersion === latestPersonaVersion) : [];
    const market = data.marketOpportunityAnalyses[0] ?? null;

    return [
      { key: 'analysis', label: 'Startup Analysis', completed: data.analyses.length > 0, count: data.analyses.length, weight: 15 },
      { key: 'leanCanvas', label: 'Lean Canvas', completed: data.leanCanvases.length > 0, count: data.leanCanvases.length, weight: 12 },
      { key: 'personas', label: 'Customer Personas', completed: latestPersonas.length > 0, count: latestPersonas.length, weight: 12 },
      { key: 'competitors', label: 'Competitor Analysis', completed: data.competitorAnalyses.length > 0, count: data.competitorAnalyses[0]?.competitors.length ?? 0, weight: 12 },
      { key: 'strategy', label: 'Strategy', completed: data.strategicAnalyses.length > 0, count: data.strategicAnalyses.length, weight: 14 },
      { key: 'investor', label: 'Investor Readiness', completed: Boolean(market?.investorReadiness), count: market?.investorReadiness ? 1 : 0, weight: 15 },
      { key: 'roadmap', label: 'Roadmap', completed: data.executionRoadmaps.length > 0, count: data.executionRoadmaps[0]?.phases.length ?? 0, weight: 12 },
      { key: 'reports', label: 'Reports', completed: data.generatedReports.length > 0, count: data.generatedReports.length, weight: 8 },
    ];
  }

  private static executionScore(tasks: RoadmapTask[]) {
    if (!tasks.length) return 45;
    const completed = tasks.filter((task) => task.status === 'Done').length;
    const progressScore = (completed / tasks.length) * 100;
    const riskPenalty = tasks.reduce((total, task) => total + (task.riskLevel === 'High' ? 8 : task.riskLevel === 'Medium' ? 3 : 0), 0);
    const dependencyPenalty = tasks.reduce((total, task) => total + Math.min(task.dependencies.length * 2, 6), 0);
    return clampScore(progressScore + 25 - riskPenalty / Math.max(tasks.length, 1) - dependencyPenalty / Math.max(tasks.length, 1));
  }

  private static competitionScore(competitors: Array<{ threatLevel: string; weaknesses: string[]; strengths: string[] }>) {
    if (!competitors.length) return 45;
    const threatPenalty = competitors.reduce((total, competitor) => {
      if (competitor.threatLevel === 'Critical') return total + 18;
      if (competitor.threatLevel === 'High') return total + 12;
      if (competitor.threatLevel === 'Medium') return total + 6;
      return total + 2;
    }, 0);
    const differentiationLift = competitors.reduce((total, competitor) => total + Math.min(competitor.weaknesses.length * 2, 8), 0);
    return clampScore(82 - threatPenalty / competitors.length + differentiationLift / competitors.length);
  }

  private static riskHeatmap(data: HealthProjectData, scores: HealthScores) {
    const roadmapTasks = data.executionRoadmaps[0]?.phases.flatMap((phase) => phase.tasks) ?? [];
    return [
      { area: 'Validation', risk: 100 - scores.validationScore, level: riskLevelFromScore(scores.validationScore), driver: data.analyses[0]?.risks[0] ?? 'Startup analysis coverage' },
      { area: 'Market', risk: 100 - scores.marketScore, level: riskLevelFromScore(scores.marketScore), driver: data.marketOpportunityAnalyses[0]?.marketOpportunity?.marketRisks[0] ?? 'Market evidence' },
      { area: 'Competition', risk: 100 - scores.competitionScore, level: riskLevelFromScore(scores.competitionScore), driver: data.competitorAnalyses[0]?.risks[0] ?? 'Competitive pressure' },
      { area: 'Execution', risk: 100 - scores.executionScore, level: riskLevelFromScore(scores.executionScore), driver: roadmapTasks.find((task) => task.riskLevel === 'High')?.title ?? 'Roadmap completion' },
      { area: 'Investor', risk: 100 - scores.investorReadinessScore, level: riskLevelFromScore(scores.investorReadinessScore), driver: data.marketOpportunityAnalyses[0]?.investorReadiness?.majorRisks[0] ?? 'Investor readiness' },
    ];
  }

  private static decisionCenter(data: HealthProjectData, scores: HealthScores, insights: ReturnType<typeof InsightGenerator.generate>, completion: CompletionItem[]): DecisionCenter {
    const strengths = [
      ...(scores.marketScore >= 75 ? ['Market opportunity is credible'] : []),
      ...(scores.strategyScore >= 75 ? ['Strategy frameworks are complete'] : []),
      ...(scores.investorReadinessScore >= 75 ? ['Investor readiness is strong'] : []),
      ...(scores.executionScore >= 70 ? ['Execution roadmap is progressing'] : []),
      ...(data.competitorAnalyses[0]?.recommendations.slice(0, 1) ?? []),
    ];
    const weaknesses = insights.filter((insight) => insight.severity !== 'Low').map((insight) => insight.title);
    const criticalRisks = [
      ...(data.analyses[0]?.risks ?? []),
      ...(data.competitorAnalyses[0]?.risks ?? []),
      ...(data.marketOpportunityAnalyses[0]?.investorReadiness?.majorRisks ?? []),
    ].slice(0, 5);

    return {
      topStrengths: strengths.length ? strengths.slice(0, 5) : ['Core project profile is available'],
      topWeaknesses: weaknesses.length ? weaknesses.slice(0, 5) : ['No critical weakness detected from saved records'],
      criticalRisks: criticalRisks.length ? criticalRisks : ['No critical risk recorded yet'],
      immediateActions: RecommendationEngine.immediateActions(insights, completion),
      quickWins: RecommendationEngine.quickWins(insights, completion),
      longTermPriorities: RecommendationEngine.longTermPriorities(insights),
    };
  }

  private static activity(data: HealthProjectData) {
    const versionCount =
      data.analyses.length +
      data.leanCanvases.length +
      new Set(data.personas.map((persona) => persona.analysisVersion)).size +
      data.competitorAnalyses.length +
      data.strategicAnalyses.length +
      data.marketOpportunityAnalyses.length +
      data.executionRoadmaps.length;

    return {
      analysisHistory: data.analyses.map((analysis) => ({ label: `Startup Analysis v${analysis.analysisVersion}`, date: analysis.generatedAt.toISOString() })),
      reportsGenerated: data.generatedReports.map((report) => ({ label: report.title, date: report.generatedAt.toISOString(), format: report.fileFormat })),
      roadmapProgress: data.executionRoadmaps[0]?.phases.map((phase) => ({
        label: phase.title,
        date: phase.updatedAt.toISOString(),
        completedTasks: phase.tasks.filter((task) => task.status === 'Done').length,
        totalTasks: phase.tasks.length,
      })) ?? [],
      versionCount,
      recentActivity: this.recentActivity(data),
    };
  }

  private static recentActivity(data: HealthProjectData) {
    const records = [
      ...data.analyses.map((analysis) => ({ label: `Startup Analysis v${analysis.analysisVersion}`, date: analysis.generatedAt })),
      ...data.leanCanvases.map((canvas) => ({ label: `Lean Canvas v${canvas.analysisVersion}`, date: canvas.updatedAt })),
      ...data.competitorAnalyses.map((analysis) => ({ label: `Competitor Analysis v${analysis.analysisVersion}`, date: analysis.updatedAt })),
      ...data.strategicAnalyses.map((analysis) => ({ label: `Strategy v${analysis.analysisVersion}`, date: analysis.updatedAt })),
      ...data.marketOpportunityAnalyses.map((analysis) => ({ label: `Market Opportunity v${analysis.analysisVersion}`, date: analysis.updatedAt })),
      ...data.executionRoadmaps.map((roadmap) => ({ label: `Roadmap v${roadmap.analysisVersion}`, date: roadmap.updatedAt })),
      ...data.generatedReports.map((report) => ({ label: report.title, date: report.generatedAt })),
    ];

    return records
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 8)
      .map((record) => ({ label: record.label, date: record.date.toISOString() }));
  }

  private static trendCard(label: string, timeline: HealthSnapshot[], key: Parameters<typeof TrendAnalyzer.scoreDelta>[1]) {
    const current = timeline.at(-1)?.[key] ?? 0;
    const delta = TrendAnalyzer.scoreDelta(timeline, key);
    return {
      label,
      value: current,
      delta,
      direction: TrendAnalyzer.direction(delta),
    };
  }

  private static latestContentDate(data: HealthProjectData) {
    const dates = [
      data.updatedAt,
      ...data.analyses.map((item) => item.updatedAt),
      ...data.leanCanvases.map((item) => item.updatedAt),
      ...data.personas.map((item) => item.updatedAt),
      ...data.competitorAnalyses.map((item) => item.updatedAt),
      ...data.strategicAnalyses.map((item) => item.updatedAt),
      ...data.marketOpportunityAnalyses.map((item) => item.updatedAt),
      ...data.executionRoadmaps.map((item) => item.updatedAt),
      ...data.generatedReports.map((item) => item.updatedAt),
    ];
    return dates.reduce((latest, date) => date.getTime() > latest.getTime() ? date : latest, data.updatedAt);
  }

  private static snapshotFromScores(projectId: string, scores: HealthScores): HealthSnapshot {
    const now = new Date();
    return {
      id: 'calculated',
      projectId,
      overallHealthScore: scores.overallHealthScore,
      validationScore: scores.validationScore,
      marketScore: scores.marketScore,
      competitionScore: scores.competitionScore,
      executionScore: scores.executionScore,
      investorReadinessScore: scores.investorReadinessScore,
      strategyScore: scores.strategyScore,
      lastCalculatedAt: now,
      createdAt: now,
      updatedAt: now,
    };
  }

  private static serializeSnapshot(snapshot: HealthSnapshot) {
    return {
      ...snapshot,
      lastCalculatedAt: snapshot.lastCalculatedAt.toISOString(),
      createdAt: snapshot.createdAt.toISOString(),
      updatedAt: snapshot.updatedAt.toISOString(),
    };
  }
}
