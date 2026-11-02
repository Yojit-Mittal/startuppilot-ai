export type HealthInsight = {
  title: string;
  category: 'Validation' | 'Market' | 'Competition' | 'Execution' | 'Investor' | 'Strategy' | 'Completeness';
  priority: 'High' | 'Medium' | 'Low';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  recommendation: string;
};

export type CompletionItem = {
  key: string;
  label: string;
  completed: boolean;
  count: number;
  weight: number;
};

export type DecisionCenter = {
  topStrengths: string[];
  topWeaknesses: string[];
  criticalRisks: string[];
  immediateActions: string[];
  quickWins: string[];
  longTermPriorities: string[];
};
