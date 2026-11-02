export const INDUSTRIES = [
  "AI",
  "Healthcare",
  "EdTech",
  "FinTech",
  "ClimateTech",
  "Cybersecurity",
  "Agriculture",
  "Marketplace",
  "Travel",
  "Gaming",
  "Manufacturing",
  "Other",
] as const;

export const STARTUP_STAGES = [
  "Idea",
  "Research",
  "Prototype",
  "MVP",
  "Beta",
  "Launched",
  "Growth",
] as const;

export const PROJECT_STATUSES = ["Draft", "Active", "Completed", "Archived"] as const;

export const PROJECT_SORT_OPTIONS = ["newest", "oldest", "alphabetical", "updated"] as const;
export const PROJECT_VIEW_OPTIONS = ["grid", "list"] as const;
export const PROJECT_VISIBILITY_OPTIONS = ["active", "archived", "deleted", "all"] as const;

export const PROJECT_PAGE_SIZES = [6, 12, 24, 48] as const;

export const INDUSTRY_LABELS: Record<ProjectIndustry, string> = {
  AI: "AI",
  Healthcare: "Healthcare",
  EdTech: "EdTech",
  FinTech: "FinTech",
  ClimateTech: "ClimateTech",
  Cybersecurity: "Cybersecurity",
  Agriculture: "Agriculture",
  Marketplace: "Marketplace",
  Travel: "Travel",
  Gaming: "Gaming",
  Manufacturing: "Manufacturing",
  Other: "Other",
};

export type ProjectIndustry = (typeof INDUSTRIES)[number];
export type ProjectStage = (typeof STARTUP_STAGES)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type ProjectSort = (typeof PROJECT_SORT_OPTIONS)[number];
export type ProjectView = (typeof PROJECT_VIEW_OPTIONS)[number];
export type ProjectVisibility = (typeof PROJECT_VISIBILITY_OPTIONS)[number];
