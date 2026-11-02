const KEYWORDS: Record<string, string[]> = {
  'Startup Details': ['startup', 'summary', 'pitch', 'overview', 'mvp', 'build first'],
  'Startup Analysis': ['risk', 'validation', 'problem', 'solution', 'mvp', 'value proposition'],
  'Lean Canvas': ['lean', 'canvas', 'business model', 'revenue', 'cost', 'metrics'],
  'Customer Personas': ['customer', 'persona', 'segment', 'buyer', 'audience', 'acquisition'],
  'Competitor Analysis': ['competitor', 'competition', 'threat', 'differentiation', 'positioning'],
  'Strategic Analysis': ['swot', 'strategy', 'porter', 'pestel', 'business model', 'forces'],
  'Market Opportunity': ['market', 'tam', 'sam', 'som', 'growth', 'gtm', 'go-to-market', 'pricing'],
  'Investor Readiness': ['investor', 'fundraising', 'pitch', 'meeting', 'readiness', 'funding'],
  'Execution Roadmap': ['roadmap', 'execution', 'task', 'priority', 'build first', 'milestone'],
  'Reports': ['report', 'export', 'document'],
  'Health Dashboard': ['health', 'readiness', 'score', 'weakness', 'strength', 'risk'],
};

export class ContextSelector {
  static select(question: string, sections: Array<{ title: string; content: string; source: string }>) {
    const lower = question.toLowerCase();
    const mustInclude = new Set(['Startup Details', 'Health Dashboard']);

    return sections.filter((section) => {
      if (mustInclude.has(section.title)) return true;
      const keywords = KEYWORDS[section.title] ?? [];
      return keywords.some((keyword) => lower.includes(keyword));
    });
  }
}
