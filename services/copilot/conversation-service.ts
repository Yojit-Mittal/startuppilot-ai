import { conversationTitleFromMessage } from '@/lib/copilot/utils';
import { CopilotRepository } from '@/repositories/copilot-repository';

export class ConversationService {
  static async ensureConversation(projectId: string, conversationId: string | undefined, firstMessage: string) {
    if (conversationId) {
      const existing = await CopilotRepository.verifyConversation(projectId, conversationId);
      if (!existing) throw new Error('Conversation not found or access denied');
      return existing;
    }

    return CopilotRepository.createConversation(projectId, conversationTitleFromMessage(firstMessage));
  }
}
