import type { z } from 'zod';
import type { reportTypeSchema } from './validation';

export const REPORT_SECTIONS = [
  'Cover Page',
  'Table of Contents',
  'Executive Summary',
  'Startup Overview',
  'Startup Analysis',
  'Lean Canvas',
  'Customer Personas',
  'Competitor Analysis',
  'Strategic Analysis',
  'SWOT',
  'Business Model Canvas',
  "Porter's Five Forces",
  'PESTEL',
  'Market Opportunity',
  'Investor Readiness',
  'Go-To-Market Strategy',
  'Execution Roadmap',
  'Recommendations',
  'Appendix',
] as const;

export const COMPLETE_REPORT_SECTIONS = [...REPORT_SECTIONS];

export const REPORT_TYPE_LABELS: Record<z.infer<typeof reportTypeSchema>, string> = {
  ExecutiveSummary: 'Executive Summary Report', StartupValidation: 'Startup Validation Report', LeanCanvas: 'Lean Canvas Report', CustomerPersonas: 'Customer Persona Report', CompetitorAnalysis: 'Competitor Analysis Report', StrategicAnalysis: 'Strategic Analysis Report', InvestorReadiness: 'Investor Readiness Report', GoToMarket: 'Go-To-Market Report', ExecutionRoadmap: 'Execution Roadmap Report', CompleteStartup: 'Complete Startup Report',
};

export const defaultSectionsForReportType = (type: z.infer<typeof reportTypeSchema>) => {
  const map: Record<z.infer<typeof reportTypeSchema>, string[]> = {
    ExecutiveSummary: ['Cover Page', 'Executive Summary', 'Startup Overview', 'Recommendations'],
    StartupValidation: ['Cover Page', 'Executive Summary', 'Startup Overview', 'Startup Analysis', 'Market Opportunity', 'Recommendations', 'Appendix'],
    LeanCanvas: ['Cover Page', 'Startup Overview', 'Lean Canvas', 'Recommendations'],
    CustomerPersonas: ['Cover Page', 'Startup Overview', 'Customer Personas', 'Recommendations'],
    CompetitorAnalysis: ['Cover Page', 'Startup Overview', 'Competitor Analysis', 'Recommendations'],
    StrategicAnalysis: ['Cover Page', 'Startup Overview', 'SWOT', 'Business Model Canvas', "Porter's Five Forces", 'PESTEL', 'Recommendations'],
    InvestorReadiness: ['Cover Page', 'Startup Overview', 'Investor Readiness', 'Recommendations'],
    GoToMarket: ['Cover Page', 'Startup Overview', 'Go-To-Market Strategy', 'Recommendations'],
    ExecutionRoadmap: ['Cover Page', 'Startup Overview', 'Execution Roadmap', 'Recommendations'],
    CompleteStartup: COMPLETE_REPORT_SECTIONS,
  };
  return map[type];
};
