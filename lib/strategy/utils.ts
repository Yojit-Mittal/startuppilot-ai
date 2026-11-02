import type {
  StrategicAnalysis,
  SWOTAnalysis,
  BusinessModelCanvas,
  PortersFiveForces,
  PESTELAnalysis,
} from "@prisma/client";

export type FullStrategicAnalysis = StrategicAnalysis & {
  swot: SWOTAnalysis | null;
  businessModel: BusinessModelCanvas | null;
  porterForces: PortersFiveForces | null;
  pestel: PESTELAnalysis | null;
};

export type SerializedSWOT = Omit<SWOTAnalysis, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export type SerializedBMC = Omit<BusinessModelCanvas, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export type SerializedPorter = Omit<PortersFiveForces, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export type SerializedPESTEL = Omit<PESTELAnalysis, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export type SerializedStrategicAnalysis = Omit<StrategicAnalysis, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
  swot: SerializedSWOT | null;
  businessModel: SerializedBMC | null;
  porterForces: SerializedPorter | null;
  pestel: SerializedPESTEL | null;
};

function serializeDates<T extends { createdAt: Date; updatedAt: Date }>(
  record: T
): Omit<T, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string } {
  return {
    ...record,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function serializeStrategicAnalysis(
  analysis: FullStrategicAnalysis
): SerializedStrategicAnalysis {
  return {
    ...serializeDates(analysis),
    swot: analysis.swot ? serializeDates(analysis.swot) : null,
    businessModel: analysis.businessModel ? serializeDates(analysis.businessModel) : null,
    porterForces: analysis.porterForces ? serializeDates(analysis.porterForces) : null,
    pestel: analysis.pestel ? serializeDates(analysis.pestel) : null,
  };
}
