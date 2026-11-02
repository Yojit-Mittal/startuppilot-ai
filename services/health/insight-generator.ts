import { riskLevelFromScore } from '@/lib/health/utils';
import type { CompletionItem, HealthInsight } from './types';
import type { HealthScores } from './score-aggregator';

export class InsightGenerator {
  static generate(scores: HealthScores, completion: CompletionItem[]): HealthInsight[] {
    const insights: HealthInsight[] = [];

    if (scores.marketScore >= 75) {
      insights.push({ title: 'Strong Market Opportunity', category: 'Market', priority: 'Medium', severity: 'Low', recommendation: 'Turn market signals into a focused go-to-market milestone.' });
    } else if (scores.marketScore < 50) {
      insights.push({ title: 'Market Readiness Needs Work', category: 'Market', priority: 'High', severity: 'High', recommendation: 'Refresh market opportunity and go-to-market assumptions before pitching.' });
    }

    if (scores.competitionScore < 55) {
      insights.push({ title: 'Weak Competitive Position', category: 'Competition', priority: 'High', severity: 'High', recommendation: 'Clarify differentiation and update competitor positioning.' });
    }

    if (scores.executionScore < 55) {
      insights.push({ title: 'Execution Risk', category: 'Execution', priority: 'High', severity: 'High', recommendation: 'Prioritize roadmap tasks with high risk or blocked dependencies.' });
    }

    if (scores.validationScore < 55) {
      insights.push({ title: 'Low Validation Score', category: 'Validation', priority: 'High', severity: 'Critical', recommendation: 'Strengthen problem, customer, and value proposition evidence.' });
    }

    if (scores.investorReadinessScore < 60) {
      insights.push({ title: 'Investor Readiness Gap', category: 'Investor', priority: 'High', severity: 'High', recommendation: 'Resolve major investor risks before preparing outreach.' });
    }

    if (scores.strategyScore >= 75) {
      insights.push({ title: 'Strategic Foundation Is Strong', category: 'Strategy', priority: 'Low', severity: 'Low', recommendation: 'Use the strategy outputs to sharpen execution sequencing.' });
    } else if (scores.strategyScore < 55) {
      insights.push({ title: 'Strategy Coverage Is Thin', category: 'Strategy', priority: 'Medium', severity: 'Medium', recommendation: 'Complete SWOT, business model, Porter, and PESTEL analysis.' });
    }

    for (const item of completion.filter((entry) => !entry.completed)) {
      insights.push({
        title: `Missing ${item.label}`,
        category: 'Completeness',
        priority: item.weight >= 15 ? 'High' : 'Medium',
        severity: item.weight >= 15 ? 'High' : 'Medium',
        recommendation: `Generate or complete ${item.label.toLowerCase()} to improve dashboard confidence.`,
      });
    }

    if (!insights.length) {
      insights.push({
        title: 'Startup Health Is Balanced',
        category: 'Strategy',
        priority: 'Low',
        severity: 'Low',
        recommendation: `Maintain current operating cadence. Current risk level is ${riskLevelFromScore(scores.overallHealthScore)}.`,
      });
    }

    return insights.slice(0, 10);
  }
}
