import { Project } from '@prisma/client';

export function buildRoadmapPrompt(params: {
  project: Project;
  analysis?: any;
  leanCanvas?: any;
  personas?: any;
  competitorAnalysis?: any;
  strategyAnalysis?: any;
  marketOpportunityAnalysis?: any;
}): string {
  const {
    project,
    analysis,
    leanCanvas,
    personas,
    competitorAnalysis,
    strategyAnalysis,
    marketOpportunityAnalysis,
  } = params;

  return `You are an expert Startup Execution Planner. Generate a comprehensive Execution Roadmap for the following startup.

STARTUP PROFILE:
Name: ${project.startupName}
Tagline: ${project.tagline || 'N/A'}
Industry: ${project.industry}
Stage: ${project.startupStage}
Country: ${project.country}
Description: ${project.description}

CONTEXT:
${analysis ? `Analysis: ${JSON.stringify(analysis)}\n` : ''}
${leanCanvas ? `Lean Canvas: ${JSON.stringify(leanCanvas)}\n` : ''}
${personas ? `Personas: ${JSON.stringify(personas)}\n` : ''}
${competitorAnalysis ? `Competitor Analysis: ${JSON.stringify(competitorAnalysis)}\n` : ''}
${strategyAnalysis ? `Strategy Analysis: ${JSON.stringify(strategyAnalysis)}\n` : ''}
${marketOpportunityAnalysis ? `Market Opportunity: ${JSON.stringify(marketOpportunityAnalysis)}\n` : ''}

INSTRUCTIONS:
Generate an execution roadmap with 4-6 phases covering the full startup lifecycle (e.g., Research/Validation, MVP, Beta, Launch, Growth). Each phase should have 4-6 tasks, for a total of 20-30 tasks.
Respond ONLY with valid JSON exactly matching the following structure (no markdown formatting, no comments, just pure JSON):

{
  "title": "string — descriptive roadmap title",
  "overview": "string — 2-3 sentence executive summary",
  "estimatedDuration": "string — e.g. '18 months'",
  "successProbability": "string — e.g. '72%'",
  "phases": [
    {
      "title": "string — phase name e.g. 'Phase 1: Research & Validation'",
      "description": "string — what this phase achieves",
      "order": 1,
      "estimatedDuration": "string — e.g. '6 weeks'",
      "objectives": ["array of 3-5 phase objectives"],
      "successCriteria": ["array of 3-4 measurable success criteria"],
      "tasks": [
        {
          "title": "string — concise task title",
          "description": "string — what to do and why",
          "priority": "High" | "Medium" | "Low",
          "status": "Todo",
          "estimatedHours": 20,
          "owner": "string — e.g. Founder, CTO, Marketing Lead",
          "dependencies": ["array of dependency task titles, empty if none"],
          "deliverables": ["array of 2-3 tangible outputs"],
          "successCriteria": "string — how to measure completion",
          "riskLevel": "High" | "Medium" | "Low",
          "kpi": "string — key metric for this task",
          "dueDate": null
        }
      ]
    }
  ]
}`;
}
