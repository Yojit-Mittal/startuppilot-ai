export const STRATEGY_FRAMEWORKS = [
  "swot",
  "businessModel",
  "porterForces",
  "pestel",
] as const;

export type StrategyFramework = (typeof STRATEGY_FRAMEWORKS)[number];

export const FRAMEWORK_LABELS: Record<StrategyFramework, string> = {
  swot: "SWOT Analysis",
  businessModel: "Business Model Canvas",
  porterForces: "Porter's Five Forces",
  pestel: "PESTEL Analysis",
};

export const FRAMEWORK_DESCRIPTIONS: Record<StrategyFramework, string> = {
  swot: "Strengths, Weaknesses, Opportunities, and Threats",
  businessModel: "Key partners, activities, resources, value propositions, and more",
  porterForces: "Competitive rivalry, supplier power, buyer power, substitutes, and new entrants",
  pestel: "Political, Economic, Social, Technological, Environmental, and Legal factors",
};

export const SWOT_SECTIONS = [
  { key: "strengths", label: "Strengths", color: "emerald", icon: "TrendingUp" },
  { key: "weaknesses", label: "Weaknesses", color: "red", icon: "TrendingDown" },
  { key: "opportunities", label: "Opportunities", color: "blue", icon: "Lightbulb" },
  { key: "threats", label: "Threats", color: "orange", icon: "AlertTriangle" },
] as const;

export const BMC_SECTIONS = [
  { key: "keyPartners", label: "Key Partners" },
  { key: "keyActivities", label: "Key Activities" },
  { key: "keyResources", label: "Key Resources" },
  { key: "valuePropositions", label: "Value Propositions" },
  { key: "customerRelationships", label: "Customer Relationships" },
  { key: "channels", label: "Channels" },
  { key: "customerSegments", label: "Customer Segments" },
  { key: "costStructure", label: "Cost Structure" },
  { key: "revenueStreams", label: "Revenue Streams" },
] as const;

export const PORTER_SECTIONS = [
  { key: "competitiveRivalry", label: "Competitive Rivalry" },
  { key: "supplierPower", label: "Supplier Power" },
  { key: "buyerPower", label: "Buyer Power" },
  { key: "threatOfSubstitutes", label: "Threat of Substitutes" },
  { key: "threatOfNewEntrants", label: "Threat of New Entrants" },
  { key: "overallIndustryAttractiveness", label: "Overall Industry Attractiveness" },
] as const;

export const PESTEL_SECTIONS = [
  { key: "political", label: "Political", color: "indigo" },
  { key: "economic", label: "Economic", color: "emerald" },
  { key: "social", label: "Social", color: "amber" },
  { key: "technological", label: "Technological", color: "blue" },
  { key: "environmental", label: "Environmental", color: "green" },
  { key: "legal", label: "Legal", color: "red" },
] as const;
