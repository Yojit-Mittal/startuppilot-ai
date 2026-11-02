import type { CopilotMessage } from '@prisma/client';

export class ConversationMemory {
  static toGeminiHistory(messages: CopilotMessage[], take = 12) {
    return messages
      .slice(-take)
      .map((message) => ({
        role: message.role === 'assistant' ? 'model' as const : 'user' as const,
        text: message.content,
      }));
  }
}
