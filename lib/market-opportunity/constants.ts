export const MO_FRAMEWORKS = ['market', 'gtm', 'investor'] as const;
export type MOFramework = typeof MO_FRAMEWORKS[number];

export const MO_FRAMEWORK_LABELS: Record<MOFramework, string> = {
  market: 'Market Opportunity',
  gtm: 'Go-To-Market Strategy',
  investor: 'Investor Readiness',
};

export const SCORE_LABELS = [
  { key: 'investmentScore', label: 'Investment Attractiveness' },
  { key: 'technologyScore', label: 'Technology Readiness' },
  { key: 'scalabilityScore', label: 'Scalability' },
  { key: 'marketScore', label: 'Market Validation' },
  { key: 'teamScore', label: 'Team Readiness' },
  { key: 'executionScore', label: 'Execution Readiness' },
] as const;

export const GTM_SECTIONS = [
  { key: 'positioning', label: 'Positioning' },
  { key: 'pricingStrategy', label: 'Pricing Strategy' },
  { key: 'launchPlan', label: 'Launch Plan' },
  { key: 'customerAcquisition', label: 'Customer Acquisition' },
  { key: 'salesStrategy', label: 'Sales Strategy' },
  { key: 'growthStrategy', label: 'Growth Strategy' },
] as const;
