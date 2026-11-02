import { COPILOT_SYSTEM_PROMPT } from './system-prompt';

export class PromptBuilder {
  static build(input: {
    question: string;
    contextSections: Array<{ title: string; content: string; source: string }>;
  }) {
    const context = input.contextSections
      .map((section) => `## ${section.title}\n${section.content}`)
      .join('\n\n');

    return `${COPILOT_SYSTEM_PROMPT}

Project context:
${context || 'No project context was available.'}

User question:
${input.question}

Answer using the project context first. Include a short "Sources used" line at the end listing the relevant context sections.`;
  }
}
