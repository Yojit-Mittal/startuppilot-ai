import { CopilotRepository } from '@/repositories/copilot-repository';

export class MemoryManager {
  static async load(projectId: string, conversationId: string) {
    const conversation = await CopilotRepository.getConversation(projectId, conversationId);
    return conversation?.messages ?? [];
  }
}
