import type { StartupAnalysis } from "@prisma/client";

export type SerializedStartupAnalysis = Omit<StartupAnalysis, "generatedAt" | "updatedAt"> & {
  generatedAt: string;
  updatedAt: string;
};

export function serializeAnalysis(analysis: StartupAnalysis): SerializedStartupAnalysis {
  return {
    ...analysis,
    generatedAt: analysis.generatedAt.toISOString(),
    updatedAt: analysis.updatedAt.toISOString(),
  };
}

export function formatAnalysisDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
