import type { CompetitorAnalysis, Competitor } from "@prisma/client";

export type SerializedCompetitor = Omit<Competitor, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export type SerializedCompetitorAnalysis = Omit<CompetitorAnalysis, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
  competitors: SerializedCompetitor[];
};

export function serializeCompetitor(
  competitor: Competitor
): SerializedCompetitor {
  return {
    ...competitor,
    createdAt: competitor.createdAt.toISOString(),
    updatedAt: competitor.updatedAt.toISOString(),
  };
}

export function serializeCompetitorAnalysis(
  analysis: CompetitorAnalysis & { competitors: Competitor[] }
): SerializedCompetitorAnalysis {
  return {
    ...analysis,
    createdAt: analysis.createdAt.toISOString(),
    updatedAt: analysis.updatedAt.toISOString(),
    competitors: analysis.competitors.map(serializeCompetitor),
  };
}

export function serializeCompetitorAnalysisHistory(
  analyses: (CompetitorAnalysis & { competitors: Competitor[] })[]
): SerializedCompetitorAnalysis[] {
  return analyses.map(serializeCompetitorAnalysis);
}
