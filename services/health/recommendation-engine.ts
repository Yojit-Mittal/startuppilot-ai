import type { CompletionItem, HealthInsight } from './types';

export class RecommendationEngine {
  static immediateActions(insights: HealthInsight[], completion: CompletionItem[]) {
    const missing = completion
      .filter((item) => !item.completed)
      .slice(0, 3)
      .map((item) => `Complete ${item.label}`);

    return [
      ...insights.filter((insight) => insight.priority === 'High').slice(0, 3).map((insight) => insight.recommendation),
      ...missing,
    ].slice(0, 5);
  }

  static quickWins(insights: HealthInsight[], completion: CompletionItem[]) {
    return [
      ...completion.filter((item) => !item.completed && item.weight <= 10).map((item) => `Add ${item.label.toLowerCase()} data`),
      ...insights.filter((insight) => insight.severity === 'Low').map((insight) => insight.recommendation),
    ].slice(0, 5);
  }

  static longTermPriorities(insights: HealthInsight[]) {
    const priorities = insights
      .filter((insight) => insight.category === 'Market' || insight.category === 'Execution' || insight.category === 'Strategy')
      .map((insight) => insight.recommendation);

    return priorities.length ? priorities.slice(0, 5) : ['Keep refreshing analyses as milestones change', 'Convert recommendations into roadmap tasks'];
  }
}
