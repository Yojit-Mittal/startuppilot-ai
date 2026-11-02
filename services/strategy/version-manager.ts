import { StrategyRepository } from "@/repositories/strategy-repository";
import type { GenerateStrategyOutput } from "@/lib/strategy/validation";

export class StrategyVersionManager {
  static async restoreVersion(projectId: string, version: number) {
    const oldVersion = await StrategyRepository.getAnalysisByVersion(projectId, version);
    if (!oldVersion) {
      throw new Error(`Version ${version} not found`);
    }

    const restoredData: GenerateStrategyOutput = {
      swot: oldVersion.swot
        ? {
            strengths: [...oldVersion.swot.strengths],
            weaknesses: [...oldVersion.swot.weaknesses],
            opportunities: [...oldVersion.swot.opportunities],
            threats: [...oldVersion.swot.threats],
          }
        : { strengths: [], weaknesses: [], opportunities: [], threats: [] },
      businessModel: oldVersion.businessModel
        ? {
            keyPartners: [...oldVersion.businessModel.keyPartners],
            keyActivities: [...oldVersion.businessModel.keyActivities],
            keyResources: [...oldVersion.businessModel.keyResources],
            valuePropositions: [...oldVersion.businessModel.valuePropositions],
            customerRelationships: [...oldVersion.businessModel.customerRelationships],
            channels: [...oldVersion.businessModel.channels],
            customerSegments: [...oldVersion.businessModel.customerSegments],
            costStructure: [...oldVersion.businessModel.costStructure],
            revenueStreams: [...oldVersion.businessModel.revenueStreams],
          }
        : {
            keyPartners: [],
            keyActivities: [],
            keyResources: [],
            valuePropositions: [],
            customerRelationships: [],
            channels: [],
            customerSegments: [],
            costStructure: [],
            revenueStreams: [],
          },
      porterForces: oldVersion.porterForces
        ? {
            competitiveRivalry: oldVersion.porterForces.competitiveRivalry,
            supplierPower: oldVersion.porterForces.supplierPower,
            buyerPower: oldVersion.porterForces.buyerPower,
            threatOfSubstitutes: oldVersion.porterForces.threatOfSubstitutes,
            threatOfNewEntrants: oldVersion.porterForces.threatOfNewEntrants,
            overallIndustryAttractiveness: oldVersion.porterForces.overallIndustryAttractiveness,
          }
        : {
            competitiveRivalry: "",
            supplierPower: "",
            buyerPower: "",
            threatOfSubstitutes: "",
            threatOfNewEntrants: "",
            overallIndustryAttractiveness: "",
          },
      pestel: oldVersion.pestel
        ? {
            political: [...oldVersion.pestel.political],
            economic: [...oldVersion.pestel.economic],
            social: [...oldVersion.pestel.social],
            technological: [...oldVersion.pestel.technological],
            environmental: [...oldVersion.pestel.environmental],
            legal: [...oldVersion.pestel.legal],
          }
        : { political: [], economic: [], social: [], technological: [], environmental: [], legal: [] },
    };

    return StrategyRepository.createAnalysis(projectId, restoredData, false);
  }

  static async deleteVersion(projectId: string, version: number) {
    return StrategyRepository.deleteAnalysisVersion(projectId, version);
  }
}
