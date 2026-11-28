'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth/session';
import { projectIdSchema } from '@/lib/projects/validation';
import {
  conversationIdSchema,
  copilotMessageSchema,
  createConversationSchema,
  pinConversationSchema,
  renameConversationSchema,
  searchConversationSchema,
} from '@/lib/copilot/validation';
import { ProjectRepository } from '@/repositories/project-repository';
import { CopilotRepository } from '@/repositories/copilot-repository';
import { CopilotService } from '@/services/copilot';
import type { ProjectPermission } from '@prisma/client';

export type SerializedCopilotMessage = {
  id: string;
  conversationId: string;
  role: string;
  content: string;
  sources: unknown[];
  tokens: number;
  createdAt: string;
};

export type SerializedCopilotConversation = {
  id: string;
  projectId: string;
  title: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  messages: SerializedCopilotMessage[];
};

export type SerializedCopilotConversationSummary = Omit<SerializedCopilotConversation, 'messages'> & {
  latestMessage: { content: string; createdAt: string } | null;
};

async function verifyProjectAccess(projectId: string, permission: ProjectPermission = 'READ') {
  const user = await requireAuth('/dashboard/projects');
  const parsed = projectIdSchema.safeParse(projectId);
  if (!parsed.success) throw new Error('Invalid project id');

  const project = await ProjectRepository.findByIdForUser(user.id, parsed.data, permission);
  if (!project) throw new Error('Project not found or access denied');
  return project;
}

export async function createConversation(projectId: string, input?: unknown) {
  try {
    await verifyProjectAccess(projectId, 'WRITE');
    const data = createConversationSchema.parse(input ?? {});
    const conversation = await CopilotRepository.createConversation(projectId, data.title ?? 'New copilot chat');
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const, data: serializeConversation(conversation) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to create conversation' };
  }
}

export async function sendMessage(projectId: string, input: unknown) {
  try {
    await verifyProjectAccess(projectId, 'WRITE');
    const data = copilotMessageSchema.parse(input);
    const result = await CopilotService.sendMessage(projectId, data);
    if (!result.success) return result;
    revalidatePath(`/dashboard/projects/${projectId}`);
    return {
      success: true as const,
      conversationId: result.conversationId,
      userMessage: serializeMessage(result.userMessage),
      assistantMessage: serializeMessage(result.assistantMessage),
    };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to send message' };
  }
}

export async function getConversation(projectId: string, conversationId: string): Promise<SerializedCopilotConversation | null> {
  try {
    await verifyProjectAccess(projectId, 'READ');
    const parsed = conversationIdSchema.parse(conversationId);
    const conversation = await CopilotRepository.getConversation(projectId, parsed);
    if (!conversation) return null;
    return serializeConversation(conversation);
  } catch {
    return null;
  }
}

export async function getConversations(projectId: string): Promise<SerializedCopilotConversationSummary[]> {
  try {
    await verifyProjectAccess(projectId, 'READ');
    const conversations = await CopilotRepository.listConversations(projectId);
    return conversations.map(serializeConversationSummary);
  } catch {
    return [];
  }
}

export async function searchConversation(projectId: string, input: unknown) {
  try {
    await verifyProjectAccess(projectId, 'READ');
    const data = searchConversationSchema.parse(input ?? {});
    const conversations = await CopilotRepository.searchConversations(projectId, data.query);
    return { success: true as const, data: conversations.map(serializeConversationSummary) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to search conversations' };
  }
}

export async function renameConversation(projectId: string, input: unknown) {
  try {
    await verifyProjectAccess(projectId, 'WRITE');
    const data = renameConversationSchema.parse(input);
    await CopilotRepository.renameConversation(projectId, data.conversationId, data.title);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to rename conversation' };
  }
}

export async function pinConversation(projectId: string, input: unknown) {
  try {
    await verifyProjectAccess(projectId, 'WRITE');
    const data = pinConversationSchema.parse(input);
    await CopilotRepository.setPinned(projectId, data.conversationId, data.isPinned);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to update conversation' };
  }
}

export async function deleteConversation(projectId: string, conversationId: string) {
  try {
    await verifyProjectAccess(projectId, 'WRITE');
    const parsed = conversationIdSchema.parse(conversationId);
    await CopilotRepository.deleteConversation(projectId, parsed);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to delete conversation' };
  }
}

export async function exportConversation(projectId: string, conversationId: string) {
  try {
    await verifyProjectAccess(projectId);
    const parsed = conversationIdSchema.parse(conversationId);
    const conversation = await CopilotRepository.getConversation(projectId, parsed);
    if (!conversation) throw new Error('Conversation not found or access denied');
    const markdown = [
      `# ${conversation.title}`,
      '',
      ...conversation.messages.map((message) => `## ${message.role === 'assistant' ? 'Copilot' : 'You'}\n\n${message.content}`),
    ].join('\n\n');
    return { success: true as const, data: { filename: `${conversation.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'copilot-chat'}.md`, content: markdown } };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to export conversation' };
  }
}

function serializeConversation(conversation: {
  id: string;
  projectId: string;
  title: string;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
  messages: Array<{
    id: string;
    conversationId: string;
    role: string;
    content: string;
    sources: unknown;
    tokens: number;
    createdAt: Date;
  }>;
}): SerializedCopilotConversation {
  return {
    id: conversation.id,
    projectId: conversation.projectId,
    title: conversation.title,
    isPinned: conversation.isPinned,
    createdAt: conversation.createdAt.toISOString(),
    updatedAt: conversation.updatedAt.toISOString(),
    messages: conversation.messages.map(serializeMessage),
  };
}

function serializeConversationSummary(conversation: {
  id: string;
  projectId: string;
  title: string;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
  messages?: Array<{ content: string; createdAt: Date }>;
}): SerializedCopilotConversationSummary {
  const latest = conversation.messages?.[0];
  return {
    id: conversation.id,
    projectId: conversation.projectId,
    title: conversation.title,
    isPinned: conversation.isPinned,
    createdAt: conversation.createdAt.toISOString(),
    updatedAt: conversation.updatedAt.toISOString(),
    latestMessage: latest ? { content: latest.content, createdAt: latest.createdAt.toISOString() } : null,
  };
}

function serializeMessage(message: {
  id: string;
  conversationId: string;
  role: string;
  content: string;
  sources: unknown;
  tokens: number;
  createdAt: Date;
}): SerializedCopilotMessage {
  return {
    id: message.id,
    conversationId: message.conversationId,
    role: message.role,
    content: message.content,
    sources: Array.isArray(message.sources) ? message.sources : [],
    tokens: message.tokens,
    createdAt: message.createdAt.toISOString(),
  };
}
