import { HealthCalculator } from '@/services/health';
import { HealthRepository } from '@/repositories/health-repository';
import { TokenOptimizer } from './token-optimizer';

export type CopilotContext = {
  sections: Array<{ title: string; content: string; source: string }>;
  sources: Array<{ label: string; source: string }>;
};

export class ContextRetriever {
  static async retrieve(projectId: string): Promise<CopilotContext> {
    const data = await HealthRepository.collectProjectHealthData(projectId);
    const health = HealthCalculator.calculate(data);
    const latestPersonaVersion = data.personas[0]?.analysisVersion;
    const latestPersonas = latestPersonaVersion ? data.personas.filter((persona) => persona.analysisVersion === latestPersonaVersion) : [];

    const sections = [
      section('Startup Details', {
        startupName: data.startupName,
        tagline: data.tagline,
        description: data.description,
        industry: data.industry,
        country: data.country,
        stage: data.startupStage,
        website: data.website,
      }),
      section('Startup Analysis', data.analyses[0] ?? null),
      section('Lean Canvas', data.leanCanvases[0] ?? null),
      section('Customer Personas', latestPersonas),
      section('Competitor Analysis', data.competitorAnalyses[0] ?? null),
      section('Strategic Analysis', data.strategicAnalyses[0] ?? null),
      section('Market Opportunity', data.marketOpportunityAnalyses[0] ?? null),
      section('Investor Readiness', data.marketOpportunityAnalyses[0]?.investorReadiness ?? null),
      section('Execution Roadmap', data.executionRoadmaps[0] ?? null),
      section('Reports', data.generatedReports.map((report) => ({ title: report.title, format: report.fileFormat, generatedAt: report.generatedAt }))),
      section('Health Dashboard', health.scores),
    ].filter((item) => item.content !== 'null' && item.content !== '[]');

    return {
      sections,
      sources: sections.map((item) => ({ label: item.title, source: item.source })),
    };
  }
}

function section(title: string, value: unknown) {
  return {
    title,
    content: TokenOptimizer.compactText(value),
    source: title,
  };
}
