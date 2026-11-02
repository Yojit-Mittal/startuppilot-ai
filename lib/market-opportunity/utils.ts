import type { MarketOpportunityAnalysis, MarketOpportunity, GoToMarketStrategy, InvestorReadiness } from '@prisma/client';

export type FullMarketOpportunityAnalysis = MarketOpportunityAnalysis & {
  marketOpportunity: MarketOpportunity | null;
  goToMarket: GoToMarketStrategy | null;
  investorReadiness: InvestorReadiness | null;
};

export type SerializedMarketOpportunity = Omit<MarketOpportunity, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string };
export type SerializedGoToMarket = Omit<GoToMarketStrategy, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string };
export type SerializedInvestorReadiness = Omit<InvestorReadiness, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string };
export type SerializedMarketOpportunityAnalysis = Omit<MarketOpportunityAnalysis, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
  marketOpportunity: SerializedMarketOpportunity | null;
  goToMarket: SerializedGoToMarket | null;
  investorReadiness: SerializedInvestorReadiness | null;
};

function serializeDates<T extends { createdAt: Date; updatedAt: Date }>(r: T): Omit<T, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string } {
  return { ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() };
}

export function serializeMarketOpportunityAnalysis(a: FullMarketOpportunityAnalysis): SerializedMarketOpportunityAnalysis {
  return {
    ...serializeDates(a),
    marketOpportunity: a.marketOpportunity ? serializeDates(a.marketOpportunity) : null,
    goToMarket: a.goToMarket ? serializeDates(a.goToMarket) : null,
    investorReadiness: a.investorReadiness ? serializeDates(a.investorReadiness) : null,
  };
}
