import { REPORT_TYPE_LABELS } from '@/lib/reporting/constants';
import type { ReportRequest } from '@/lib/reporting/validation';
import type { ReportData } from './report-builder-service';

export type ReportMetric = {
  label: string;
  value: string;
};

export type ReportTable = {
  columns: string[];
  rows: string[][];
};

export type ReportBlock =
  | { type: 'paragraph'; title?: string; content: string }
  | { type: 'list'; title?: string; items: string[] }
  | { type: 'metrics'; title?: string; metrics: ReportMetric[] }
  | { type: 'table'; title?: string; table: ReportTable };

export type ReportSection = {
  id: string;
  title: string;
  kicker?: string;
  summary?: string;
  blocks: ReportBlock[];
};

export type GeneratedReportSnapshot = {
  meta: {
    title: string;
    description: string;
    reportType: ReportRequest['reportType'];
    reportLabel: string;
    fileFormat: ReportRequest['fileFormat'];
    generatedAt: string;
    projectId: string;
    projectName: string;
    tagline: string;
    industry: string;
    country: string;
    stage: string;
  };
  sections: ReportSection[];
};

const EMPTY_STATE = 'No saved record is available for this section yet.';

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const asDate = (value: Date | string | null | undefined) => {
  if (!value) return 'Not available';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
};

const list = (items: string[] | null | undefined) => (items?.length ? items : [EMPTY_STATE]);

const paragraph = (content: string | null | undefined, title?: string): ReportBlock => ({
  type: 'paragraph',
  ...(title ? { title } : {}),
  content: content?.trim() || EMPTY_STATE,
});

const listBlock = (items: string[] | null | undefined, title?: string): ReportBlock => ({
  type: 'list',
  ...(title ? { title } : {}),
  items: list(items),
});

const metricsBlock = (metrics: ReportMetric[], title?: string): ReportBlock => ({
  type: 'metrics',
  ...(title ? { title } : {}),
  metrics: metrics.length ? metrics : [{ label: 'Status', value: EMPTY_STATE }],
});

const tableBlock = (columns: string[], rows: string[][], title?: string): ReportBlock => ({
  type: 'table',
  ...(title ? { title } : {}),
  table: { columns, rows: rows.length ? rows : [['Status', EMPTY_STATE].slice(0, columns.length)] },
});

export class ReportDocumentBuilder {
  static build(data: ReportData, request: ReportRequest): GeneratedReportSnapshot {
    const generatedAt = new Date().toISOString();
    const sections = request.sections
      .map((section) => this.sectionFor(data, section, request.sections))
      .filter((section): section is ReportSection => Boolean(section));

    return {
      meta: {
        title: request.title,
        description: request.description || `${REPORT_TYPE_LABELS[request.reportType]} for ${data.startupName}`,
        reportType: request.reportType,
        reportLabel: REPORT_TYPE_LABELS[request.reportType],
        fileFormat: request.fileFormat,
        generatedAt,
        projectId: data.id,
        projectName: data.startupName,
        tagline: data.tagline,
        industry: data.industry,
        country: data.country,
        stage: data.startupStage,
      },
      sections,
    };
  }

  private static sectionFor(data: ReportData, section: string, selectedSections: string[]): ReportSection | null {
    const latestAnalysis = data.analyses[0] ?? null;
    const latestCanvas = data.leanCanvases[0] ?? null;
    const latestPersonaVersion = data.personas[0]?.analysisVersion;
    const latestPersonas = latestPersonaVersion ? data.personas.filter((persona) => persona.analysisVersion === latestPersonaVersion) : [];
    const latestCompetitors = data.competitorAnalyses[0] ?? null;
    const latestStrategy = data.strategicAnalyses[0] ?? null;
    const latestMarket = data.marketOpportunityAnalyses[0] ?? null;
    const latestRoadmap = data.executionRoadmaps[0] ?? null;

    const base = {
      id: slugify(section),
      title: section,
    };

    switch (section) {
      case 'Cover Page':
        return {
          ...base,
          kicker: 'StartupPilot AI Report',
          summary: data.tagline,
          blocks: [
            paragraph(data.description, data.startupName),
            metricsBlock([
              { label: 'Industry', value: data.industry },
              { label: 'Country', value: data.country },
              { label: 'Stage', value: data.startupStage },
              { label: 'Generated', value: asDate(new Date()) },
            ]),
          ],
        };
      case 'Table of Contents':
        return {
          ...base,
          summary: 'Included sections for this export.',
          blocks: [listBlock(selectedSections.filter((item) => item !== 'Table of Contents'), 'Contents')],
        };
      case 'Executive Summary':
        return {
          ...base,
          summary: latestAnalysis?.executiveSummary ?? data.description,
          blocks: [
            metricsBlock([
              { label: 'Overall score', value: latestAnalysis ? `${latestAnalysis.overallScore}/100` : 'Not scored' },
              { label: 'Confidence', value: latestAnalysis ? `${latestAnalysis.confidenceScore}/100` : 'Not scored' },
              { label: 'Investor readiness', value: latestMarket?.investorReadiness ? `${latestMarket.investorReadiness.overallScore}/100` : 'Not scored' },
              { label: 'Roadmap duration', value: latestRoadmap?.estimatedDuration ?? 'Not planned' },
            ]),
            paragraph(latestAnalysis?.valueProposition, 'Value proposition'),
            listBlock(latestAnalysis?.recommendations, 'Priority recommendations'),
          ],
        };
      case 'Startup Overview':
        return {
          ...base,
          summary: data.tagline,
          blocks: [
            paragraph(data.description, 'Company description'),
            metricsBlock([
              { label: 'Startup', value: data.startupName },
              { label: 'Industry', value: data.industry },
              { label: 'Country', value: data.country },
              { label: 'Stage', value: data.startupStage },
              { label: 'Website', value: data.website ?? 'Not added' },
            ]),
          ],
        };
      case 'Startup Analysis':
        return {
          ...base,
          summary: latestAnalysis?.executiveSummary ?? EMPTY_STATE,
          blocks: [
            paragraph(latestAnalysis?.problemStatement, 'Problem'),
            paragraph(latestAnalysis?.solutionOverview, 'Solution'),
            paragraph(latestAnalysis?.targetAudience, 'Target audience'),
            paragraph(latestAnalysis?.competitiveAdvantage, 'Competitive advantage'),
            paragraph(latestAnalysis?.marketOpportunity, 'Market opportunity'),
            listBlock(latestAnalysis?.risks, 'Risks'),
            listBlock(latestAnalysis?.recommendations, 'Recommendations'),
          ],
        };
      case 'Lean Canvas':
        return {
          ...base,
          summary: latestCanvas ? `Lean Canvas v${latestCanvas.analysisVersion}` : EMPTY_STATE,
          blocks: [
            tableBlock(
              ['Block', 'Insight'],
              latestCanvas
                ? [
                    ['Problem', latestCanvas.problem],
                    ['Customer segments', latestCanvas.customerSegments],
                    ['Unique value proposition', latestCanvas.uniqueValueProposition],
                    ['Solution', latestCanvas.solution],
                    ['Channels', latestCanvas.channels],
                    ['Revenue streams', latestCanvas.revenueStreams],
                    ['Cost structure', latestCanvas.costStructure],
                    ['Key metrics', latestCanvas.keyMetrics],
                    ['Unfair advantage', latestCanvas.unfairAdvantage],
                  ]
                : [],
            ),
          ],
        };
      case 'Customer Personas':
        return {
          ...base,
          summary: latestPersonas.length ? `${latestPersonas.length} saved persona profiles` : EMPTY_STATE,
          blocks: [
            tableBlock(
              ['Persona', 'Role', 'Location', 'Goals', 'Pain points'],
              latestPersonas.map((persona) => [
                persona.personaName,
                persona.occupation,
                persona.location,
                persona.goals,
                persona.painPoints,
              ]),
            ),
          ],
        };
      case 'Competitor Analysis':
        return {
          ...base,
          summary: latestCompetitors?.marketOverview ?? EMPTY_STATE,
          blocks: [
            metricsBlock([
              { label: 'Market size', value: latestCompetitors?.marketSize ?? 'Not available' },
              { label: 'Growth rate', value: latestCompetitors?.growthRate ?? 'Not available' },
              { label: 'Competitors tracked', value: String(latestCompetitors?.competitors.length ?? 0) },
            ]),
            tableBlock(
              ['Competitor', 'Type', 'Threat', 'Market share', 'Differentiation'],
              latestCompetitors?.competitors.map((competitor) => [
                competitor.name,
                competitor.competitorType,
                competitor.threatLevel,
                competitor.marketShare,
                competitor.differentiation,
              ]) ?? [],
              'Competitive landscape',
            ),
            listBlock(latestCompetitors?.keyTrends, 'Key trends'),
            listBlock(latestCompetitors?.recommendations, 'Competitive recommendations'),
          ],
        };
      case 'Strategic Analysis':
        return {
          ...base,
          summary: latestStrategy ? `Strategic intelligence v${latestStrategy.analysisVersion}` : EMPTY_STATE,
          blocks: [
            listBlock(latestStrategy?.swot?.opportunities, 'Strategic opportunities'),
            listBlock(latestStrategy?.businessModel?.valuePropositions, 'Business model value propositions'),
            paragraph(latestStrategy?.porterForces?.overallIndustryAttractiveness, 'Industry attractiveness'),
            listBlock(latestStrategy?.pestel?.technological, 'Technology signals'),
          ],
        };
      case 'SWOT':
        return {
          ...base,
          summary: latestStrategy?.swot ? 'Strengths, weaknesses, opportunities, and threats.' : EMPTY_STATE,
          blocks: [
            tableBlock(
              ['Quadrant', 'Insights'],
              latestStrategy?.swot
                ? [
                    ['Strengths', latestStrategy.swot.strengths.join('\n')],
                    ['Weaknesses', latestStrategy.swot.weaknesses.join('\n')],
                    ['Opportunities', latestStrategy.swot.opportunities.join('\n')],
                    ['Threats', latestStrategy.swot.threats.join('\n')],
                  ]
                : [],
            ),
          ],
        };
      case 'Business Model Canvas':
        return {
          ...base,
          summary: latestStrategy?.businessModel ? 'Business model operating logic.' : EMPTY_STATE,
          blocks: [
            tableBlock(
              ['Canvas block', 'Details'],
              latestStrategy?.businessModel
                ? [
                    ['Key partners', latestStrategy.businessModel.keyPartners.join('\n')],
                    ['Key activities', latestStrategy.businessModel.keyActivities.join('\n')],
                    ['Key resources', latestStrategy.businessModel.keyResources.join('\n')],
                    ['Value propositions', latestStrategy.businessModel.valuePropositions.join('\n')],
                    ['Customer relationships', latestStrategy.businessModel.customerRelationships.join('\n')],
                    ['Channels', latestStrategy.businessModel.channels.join('\n')],
                    ['Customer segments', latestStrategy.businessModel.customerSegments.join('\n')],
                    ['Cost structure', latestStrategy.businessModel.costStructure.join('\n')],
                    ['Revenue streams', latestStrategy.businessModel.revenueStreams.join('\n')],
                  ]
                : [],
            ),
          ],
        };
      case "Porter's Five Forces":
        return {
          ...base,
          summary: latestStrategy?.porterForces?.overallIndustryAttractiveness ?? EMPTY_STATE,
          blocks: [
            tableBlock(
              ['Force', 'Assessment'],
              latestStrategy?.porterForces
                ? [
                    ['Competitive rivalry', latestStrategy.porterForces.competitiveRivalry],
                    ['Supplier power', latestStrategy.porterForces.supplierPower],
                    ['Buyer power', latestStrategy.porterForces.buyerPower],
                    ['Threat of substitutes', latestStrategy.porterForces.threatOfSubstitutes],
                    ['Threat of new entrants', latestStrategy.porterForces.threatOfNewEntrants],
                  ]
                : [],
            ),
          ],
        };
      case 'PESTEL':
        return {
          ...base,
          summary: latestStrategy?.pestel ? 'Macro environment signals.' : EMPTY_STATE,
          blocks: [
            tableBlock(
              ['Factor', 'Signals'],
              latestStrategy?.pestel
                ? [
                    ['Political', latestStrategy.pestel.political.join('\n')],
                    ['Economic', latestStrategy.pestel.economic.join('\n')],
                    ['Social', latestStrategy.pestel.social.join('\n')],
                    ['Technological', latestStrategy.pestel.technological.join('\n')],
                    ['Environmental', latestStrategy.pestel.environmental.join('\n')],
                    ['Legal', latestStrategy.pestel.legal.join('\n')],
                  ]
                : [],
            ),
          ],
        };
      case 'Market Opportunity':
        return {
          ...base,
          summary: latestMarket?.marketOpportunity?.marketSummary ?? EMPTY_STATE,
          blocks: [
            metricsBlock([
              { label: 'TAM', value: latestMarket?.marketOpportunity?.tam ?? 'Not available' },
              { label: 'SAM', value: latestMarket?.marketOpportunity?.sam ?? 'Not available' },
              { label: 'SOM', value: latestMarket?.marketOpportunity?.som ?? 'Not available' },
              { label: 'Growth rate', value: latestMarket?.marketOpportunity?.marketGrowthRate ?? 'Not available' },
            ]),
            listBlock(latestMarket?.marketOpportunity?.expansionOpportunities, 'Expansion opportunities'),
            listBlock(latestMarket?.marketOpportunity?.marketRisks, 'Market risks'),
          ],
        };
      case 'Investor Readiness':
        return {
          ...base,
          summary: latestMarket?.investorReadiness?.fundingStageRecommendation ?? EMPTY_STATE,
          blocks: [
            metricsBlock([
              { label: 'Overall', value: latestMarket?.investorReadiness ? `${latestMarket.investorReadiness.overallScore}/100` : 'Not scored' },
              { label: 'Investment', value: latestMarket?.investorReadiness ? `${latestMarket.investorReadiness.investmentScore}/100` : 'Not scored' },
              { label: 'Technology', value: latestMarket?.investorReadiness ? `${latestMarket.investorReadiness.technologyScore}/100` : 'Not scored' },
              { label: 'Scalability', value: latestMarket?.investorReadiness ? `${latestMarket.investorReadiness.scalabilityScore}/100` : 'Not scored' },
              { label: 'Market', value: latestMarket?.investorReadiness ? `${latestMarket.investorReadiness.marketScore}/100` : 'Not scored' },
              { label: 'Execution', value: latestMarket?.investorReadiness ? `${latestMarket.investorReadiness.executionScore}/100` : 'Not scored' },
            ]),
            listBlock(latestMarket?.investorReadiness?.keyStrengths, 'Investor-facing strengths'),
            listBlock(latestMarket?.investorReadiness?.majorRisks, 'Major risks'),
            listBlock(latestMarket?.investorReadiness?.recommendations, 'Investor readiness actions'),
          ],
        };
      case 'Go-To-Market Strategy':
        return {
          ...base,
          summary: latestMarket?.goToMarket?.positioning ?? EMPTY_STATE,
          blocks: [
            paragraph(latestMarket?.goToMarket?.pricingStrategy, 'Pricing'),
            paragraph(latestMarket?.goToMarket?.launchPlan, 'Launch plan'),
            paragraph(latestMarket?.goToMarket?.customerAcquisition, 'Customer acquisition'),
            paragraph(latestMarket?.goToMarket?.salesStrategy, 'Sales strategy'),
            paragraph(latestMarket?.goToMarket?.growthStrategy, 'Growth strategy'),
            listBlock(latestMarket?.goToMarket?.marketingChannels, 'Marketing channels'),
            listBlock(latestMarket?.goToMarket?.earlyAdopters, 'Early adopters'),
          ],
        };
      case 'Execution Roadmap':
        return {
          ...base,
          summary: latestRoadmap?.overview ?? EMPTY_STATE,
          blocks: [
            metricsBlock([
              { label: 'Duration', value: latestRoadmap?.estimatedDuration ?? 'Not available' },
              { label: 'Success probability', value: latestRoadmap?.successProbability ?? 'Not available' },
              { label: 'Phases', value: String(latestRoadmap?.phases.length ?? 0) },
            ]),
            tableBlock(
              ['Phase', 'Duration', 'Objectives', 'Tasks'],
              latestRoadmap?.phases.map((phase) => [
                phase.title,
                phase.estimatedDuration,
                phase.objectives.join('\n'),
                phase.tasks.map((task) => `${task.title} (${task.priority}, ${task.status})`).join('\n'),
              ]) ?? [],
            ),
          ],
        };
      case 'Recommendations': {
        const recommendations = [
          ...(latestAnalysis?.recommendations ?? []),
          ...(latestCompetitors?.recommendations ?? []),
          ...(latestMarket?.investorReadiness?.recommendations ?? []),
          ...(latestMarket?.marketOpportunity?.expansionOpportunities ?? []),
        ];
        return {
          ...base,
          summary: recommendations.length ? 'Consolidated actions from saved analyses.' : EMPTY_STATE,
          blocks: [listBlock([...new Set(recommendations)], 'Recommended actions')],
        };
      }
      case 'Appendix':
        return {
          ...base,
          summary: 'Saved records used to assemble this report.',
          blocks: [
            tableBlock(
              ['Source', 'Version', 'Saved date'],
              [
                ['Startup Analysis', latestAnalysis?.analysisVersion ? `v${latestAnalysis.analysisVersion}` : 'Missing', asDate(latestAnalysis?.generatedAt)],
                ['Lean Canvas', latestCanvas?.analysisVersion ? `v${latestCanvas.analysisVersion}` : 'Missing', asDate(latestCanvas?.createdAt)],
                ['Customer Personas', latestPersonaVersion ? `v${latestPersonaVersion}` : 'Missing', asDate(latestPersonas[0]?.createdAt)],
                ['Competitor Analysis', latestCompetitors?.analysisVersion ? `v${latestCompetitors.analysisVersion}` : 'Missing', asDate(latestCompetitors?.createdAt)],
                ['Strategic Analysis', latestStrategy?.analysisVersion ? `v${latestStrategy.analysisVersion}` : 'Missing', asDate(latestStrategy?.createdAt)],
                ['Market Opportunity', latestMarket?.analysisVersion ? `v${latestMarket.analysisVersion}` : 'Missing', asDate(latestMarket?.createdAt)],
                ['Execution Roadmap', latestRoadmap?.analysisVersion ? `v${latestRoadmap.analysisVersion}` : 'Missing', asDate(latestRoadmap?.createdAt)],
              ],
            ),
          ],
        };
      default:
        return null;
    }
  }
}
