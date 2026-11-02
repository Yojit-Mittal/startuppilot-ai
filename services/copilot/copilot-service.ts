import { estimateTokens } from '@/lib/copilot/utils';
import { GeminiClient } from '@/services/ai/gemini-client';
import { toFriendlyAiError } from '@/services/ai/errors';
import { CopilotRepository } from '@/repositories/copilot-repository';
import { ContextRetriever } from './context-retriever';
import { ContextSelector } from './context-selector';
import { ConversationMemory } from './conversation-memory';
import { ConversationService } from './conversation-service';
import { MemoryManager } from './memory-manager';
import { PromptBuilder } from './prompt-builder';
import { TokenOptimizer } from './token-optimizer';

export class CopilotService {
  static async sendMessage(projectId: string, input: { conversationId?: string; content: string }) {
    try {
      const conversation = await ConversationService.ensureConversation(projectId, input.conversationId, input.content);
      const priorMessages = await MemoryManager.load(projectId, conversation.id);
      const context = await ContextRetriever.retrieve(projectId);
      const selected = TokenOptimizer.trimSections(ContextSelector.select(input.content, context.sections));
      const prompt = PromptBuilder.build({ question: input.content, contextSections: selected });
      const userMessage = await CopilotRepository.addMessage(conversation.id, {
        role: 'user',
        content: input.content,
        tokens: estimateTokens(input.content),
      });

      const client = new GeminiClient({ timeoutMs: 60_000 });
      const answer = await client.generateText(prompt, ConversationMemory.toGeminiHistory(priorMessages));
      const sources = selected.map((section) => ({ label: section.title, source: section.source }));
      const assistantMessage = await CopilotRepository.addMessage(conversation.id, {
        role: 'assistant',
        content: answer,
        sources,
        tokens: estimateTokens(answer),
      });

      return {
        success: true as const,
        conversationId: conversation.id,
        userMessage,
        assistantMessage,
      };
    } catch (error) {
      return {
        success: false as const,
        error: toFriendlyAiError(error),
      };
    }
  }
}
