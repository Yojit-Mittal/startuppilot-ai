import { z } from 'zod';

export const copilotMessageSchema = z.object({
  conversationId: z.string().uuid().optional(),
  content: z.string().trim().min(1, 'Enter a message').max(4_000, 'Message must be 4,000 characters or fewer'),
});

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
});

export const renameConversationSchema = z.object({
  conversationId: z.string().uuid(),
  title: z.string().trim().min(1, 'Title is required').max(160, 'Title must be 160 characters or fewer'),
});

export const conversationIdSchema = z.string().uuid();

export const searchConversationSchema = z.object({
  query: z.string().trim().max(120).optional().default(''),
});

export const pinConversationSchema = z.object({
  conversationId: z.string().uuid(),
  isPinned: z.boolean(),
});

export type CopilotMessageInput = z.infer<typeof copilotMessageSchema>;
