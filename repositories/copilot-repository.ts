import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export class CopilotRepository {
  static async createConversation(projectId: string, title = 'New copilot chat') {
    return prisma.copilotConversation.create({
      data: { projectId, title },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  }

  static async listConversations(projectId: string) {
    return prisma.copilotConversation.findMany({
      where: { projectId },
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
      include: { messages: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });
  }

  static async searchConversations(projectId: string, query: string) {
    return prisma.copilotConversation.findMany({
      where: {
        projectId,
        ...(query
          ? {
              OR: [
                { title: { contains: query, mode: 'insensitive' } },
                { messages: { some: { content: { contains: query, mode: 'insensitive' } } } },
              ],
            }
          : {}),
      },
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
      include: { messages: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });
  }

  static async getConversation(projectId: string, conversationId: string) {
    return prisma.copilotConversation.findFirst({
      where: { id: conversationId, projectId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  }

  static async verifyConversation(projectId: string, conversationId: string) {
    return prisma.copilotConversation.findFirst({
      where: { id: conversationId, projectId },
      select: { id: true, projectId: true, title: true },
    });
  }

  static async renameConversation(projectId: string, conversationId: string, title: string) {
    return prisma.copilotConversation.updateMany({
      where: { id: conversationId, projectId },
      data: { title },
    });
  }

  static async setPinned(projectId: string, conversationId: string, isPinned: boolean) {
    return prisma.copilotConversation.updateMany({
      where: { id: conversationId, projectId },
      data: { isPinned },
    });
  }

  static async deleteConversation(projectId: string, conversationId: string) {
    return prisma.copilotConversation.deleteMany({
      where: { id: conversationId, projectId },
    });
  }

  static async addMessage(conversationId: string, data: {
    role: 'user' | 'assistant';
    content: string;
    sources?: Prisma.InputJsonValue;
    tokens?: number;
  }) {
    const message = await prisma.copilotMessage.create({
      data: {
        conversationId,
        role: data.role,
        content: data.content,
        sources: data.sources ?? [],
        tokens: data.tokens ?? 0,
      },
    });

    await prisma.copilotConversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return message;
  }
}
