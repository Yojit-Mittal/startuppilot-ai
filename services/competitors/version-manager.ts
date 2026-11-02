import { CompetitorRepository } from "@/repositories/competitor-repository";

export class CompetitorVersionManager {
  static async restoreVersion(projectId: string, version: number) {
    // Get the old version
    const oldVersion = await CompetitorRepository.getAnalysisByVersion(projectId, version);
    if (!oldVersion) {
      throw new Error(`Version ${version} not found`);
    }

    const { id, projectId: _, analysisVersion, createdAt, updatedAt, competitors, ...analysisData } = oldVersion;
    
    // Format competitors for insertion
    const newCompetitors = competitors.map((comp) => {
      const { id: __, analysisId: ___, createdAt: ____, updatedAt: _____, ...compData } = comp;
      return compData;
    });

    // Create new entry (which automatically gets the latest version number)
    return CompetitorRepository.createAnalysis(projectId, analysisData, newCompetitors);
  }

  static async deleteVersion(projectId: string, version: number) {
    return CompetitorRepository.deleteAnalysisVersion(projectId, version);
  }
}
