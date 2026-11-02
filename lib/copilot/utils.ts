export function estimateTokens(value: string) {
  return Math.ceil(value.trim().length / 4);
}

export function conversationTitleFromMessage(message: string) {
  const normalized = message.replace(/\s+/g, ' ').trim();
  if (!normalized) return 'New copilot chat';
  return normalized.length > 56 ? `${normalized.slice(0, 53)}...` : normalized;
}

export function formatCopilotDate(value: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}
