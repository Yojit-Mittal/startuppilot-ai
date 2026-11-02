import { estimateTokens } from '@/lib/copilot/utils';

export class TokenOptimizer {
  static trimSections(sections: Array<{ title: string; content: string; source: string }>, maxTokens = 5_500) {
    const selected: Array<{ title: string; content: string; source: string }> = [];
    let used = 0;

    for (const section of sections) {
      const tokens = estimateTokens(section.content);
      if (used + tokens <= maxTokens) {
        selected.push(section);
        used += tokens;
        continue;
      }

      const remaining = Math.max(0, maxTokens - used);
      if (remaining > 120) {
        selected.push({
          ...section,
          content: `${section.content.slice(0, remaining * 4)}\n[Context truncated for token budget]`,
        });
      }
      break;
    }

    return selected;
  }

  static compactText(value: unknown) {
    return JSON.stringify(value, null, 2)
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n');
  }
}
