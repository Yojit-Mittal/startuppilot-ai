'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Bot,
  Check,
  Copy,
  Download,
  Loader2,
  MoreVertical,
  PanelLeft,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Search,
  Send,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  createConversation,
  deleteConversation,
  exportConversation,
  getConversation,
  pinConversation,
  renameConversation,
  searchConversation,
  sendMessage,
  type SerializedCopilotConversation,
  type SerializedCopilotConversationSummary,
  type SerializedCopilotMessage,
} from '@/app/dashboard/projects/[id]/copilot/actions';
import { formatCopilotDate } from '@/lib/copilot/utils';

type ConversationSummary = SerializedCopilotConversationSummary;
type Conversation = SerializedCopilotConversation;
type Message = SerializedCopilotMessage;

const SUGGESTIONS = [
  'What are my biggest risks?',
  'What should I build first?',
  'Prepare me for investor meetings.',
  'Which competitors are strongest?',
  'Suggest customer acquisition ideas.',
  'Generate a one-minute startup pitch.',
];

export function CopilotPanel({
  projectId,
  conversations,
  initialConversation,
  isProjectDeleted,
}: {
  projectId: string;
  conversations: ConversationSummary[];
  initialConversation: Conversation | null;
  isProjectDeleted?: boolean;
}) {
  const [items, setItems] = useState(conversations);
  const [active, setActive] = useState(initialConversation);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down'>>({});
  const bottomRef = useRef<HTMLDivElement>(null);
  const runIdRef = useRef(0);
  const cancelledRunRef = useRef<number | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [active?.messages.length, streamingMessage]);

  const filteredItems = useMemo(() => items, [items]);

  const create = useMutation({
    mutationFn: () => createConversation(projectId, {}),
    onSuccess: (result) => {
      if (!result.success) return setError(result.error);
      setItems((current) => [summaryFromConversation(result.data), ...current]);
      setActive(result.data);
      setError(null);
    },
  });

  const load = useMutation({
    mutationFn: (conversationId: string) => getConversation(projectId, conversationId),
    onSuccess: (conversation) => {
      if (conversation) {
        setActive(conversation);
        setError(null);
      }
    },
  });

  const searchMutation = useMutation({
    mutationFn: () => searchConversation(projectId, { query: search }),
    onSuccess: (result) => {
      if (!result.success) return setError(result.error);
      setItems(result.data);
    },
  });

  const send = useMutation({
    mutationFn: (content: string) => sendMessage(projectId, { conversationId: active?.id === 'pending' ? undefined : active?.id, content }),
    onMutate: (content) => {
      const runId = runIdRef.current;
      setError(null);
      setStreamingMessage('');
      const optimisticUser: Message = {
        id: `local-${Date.now()}`,
        conversationId: active?.id ?? 'pending',
        role: 'user',
        content,
        sources: [],
        tokens: Math.ceil(content.length / 4),
        createdAt: new Date().toISOString(),
      };
      setActive((current) =>
        current
          ? { ...current, messages: [...current.messages, optimisticUser] }
          : { ...emptyConversation('pending'), projectId, messages: [optimisticUser] }
      );
      setInput('');
      return { runId };
    },
    onSuccess: async (result, _content, context) => {
      if (context && cancelledRunRef.current === context.runId) return;
      if (!result.success) {
        setActive((current) => {
          if (!current) return current;
          const remaining = current.messages.filter((message) => !message.id.startsWith('local-'));
          return current.id === 'pending' && remaining.length === 0 ? null : { ...current, messages: remaining };
        });
        setError(result.error);
        return;
      }

      setActive((current) => {
        const base = current?.id === result.conversationId ? current : { ...emptyConversation(result.conversationId), projectId, messages: current?.messages ?? [] };
        const withoutDuplicateAssistant = base.messages.filter((message) => message.id !== result.assistantMessage.id);
        const hasLocal = withoutDuplicateAssistant.some((message) => message.id.startsWith('local-'));
        const nextMessages = hasLocal
          ? withoutDuplicateAssistant.map((message) => message.id.startsWith('local-') ? result.userMessage : message)
          : [...withoutDuplicateAssistant, result.userMessage];
        return {
          ...base,
          id: result.conversationId,
          messages: nextMessages,
        };
      });

      await revealAssistantMessage(result.assistantMessage, () => !context || cancelledRunRef.current !== context.runId);
      setItems((current) => upsertSummary(current, result.conversationId, result.userMessage.content));
    },
    onError: (err) => {
      setActive((current) => {
        if (!current) return current;
        const remaining = current.messages.filter((message) => !message.id.startsWith('local-'));
        return current.id === 'pending' && remaining.length === 0 ? null : { ...current, messages: remaining };
      });
      setError(err instanceof Error ? err.message : 'Failed to send message');
    },
  });

  async function revealAssistantMessage(message: Message, shouldContinue: () => boolean) {
    const chunks = chunkText(message.content);
    let next = '';
    for (const chunk of chunks) {
      if (!shouldContinue()) {
        setStreamingMessage('');
        return;
      }
      next += chunk;
      setStreamingMessage(next);
      await new Promise((resolve) => setTimeout(resolve, 14));
    }
    if (!shouldContinue()) {
      setStreamingMessage('');
      return;
    }
    setStreamingMessage('');
    setActive((current) => current ? { ...current, messages: [...current.messages, message] } : current);
  }

  function submit(content = input) {
    const trimmed = content.trim();
    if (!trimmed || send.isPending || isProjectDeleted) return;
    runIdRef.current += 1;
    cancelledRunRef.current = null;
    send.mutate(trimmed);
  }

  function cancelGeneration() {
    cancelledRunRef.current = runIdRef.current;
    setStreamingMessage('');
    setError('Generation cancelled.');
  }

  function regenerate() {
    const lastUser = [...(active?.messages ?? [])].reverse().find((message) => message.role === 'user');
    if (lastUser) submit(lastUser.content);
  }

  async function handleRename(conversation: ConversationSummary) {
    const title = window.prompt('Rename conversation', conversation.title);
    if (!title) return;
    const result = await renameConversation(projectId, { conversationId: conversation.id, title });
    if (!result.success) return setError(result.error);
    setItems((current) => current.map((item) => item.id === conversation.id ? { ...item, title } : item));
    setActive((current) => current?.id === conversation.id ? { ...current, title } : current);
  }

  async function handleDelete(conversationId: string) {
    const result = await deleteConversation(projectId, conversationId);
    if (!result.success) return setError(result.error);
    setItems((current) => current.filter((item) => item.id !== conversationId));
    if (active?.id === conversationId) setActive(null);
  }

  async function handlePin(conversation: ConversationSummary) {
    const result = await pinConversation(projectId, { conversationId: conversation.id, isPinned: !conversation.isPinned });
    if (!result.success) return setError(result.error);
    setItems((current) => current.map((item) => item.id === conversation.id ? { ...item, isPinned: !item.isPinned } : item).sort(sortConversations));
  }

  async function handleExport() {
    if (!active) return;
    const result = await exportConversation(projectId, active.id);
    if (!result.success) return setError(result.error);
    const url = URL.createObjectURL(new Blob([result.data.content], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = result.data.filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function copyMessage(message: Message) {
    await navigator.clipboard.writeText(message.content);
    setCopiedId(message.id);
    setTimeout(() => setCopiedId(null), 1_500);
  }

  return (
    <Card className="overflow-hidden border-border/70 bg-card/80 shadow-sm">
      <div className="grid min-h-[720px] lg:grid-cols-[320px_1fr]">
        <aside className={sidebarOpen ? 'border-b border-border/70 bg-muted/30 lg:border-b-0 lg:border-r' : 'hidden lg:block lg:w-0 lg:border-r'}>
          {sidebarOpen && (
            <ConversationSidebar
              conversations={filteredItems}
              activeId={active?.id}
              search={search}
              loading={load.isPending || searchMutation.isPending}
              onSearchChange={setSearch}
              onSearch={() => searchMutation.mutate()}
              onNew={() => create.mutate()}
              onSelect={(id) => load.mutate(id)}
              onRename={handleRename}
              onDelete={handleDelete}
              onPin={handlePin}
            />
          )}
        </aside>

        <section className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between border-b border-border/70 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <Button size="icon" variant="ghost" onClick={() => setSidebarOpen((value) => !value)} aria-label="Toggle conversation sidebar">
                <PanelLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold">{active?.title ?? 'AI Copilot'}</h2>
                <p className="text-xs text-muted-foreground">Context-aware answers from saved project data</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={regenerate} disabled={!active || send.isPending} className="gap-2">
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </Button>
              {(send.isPending || streamingMessage) && (
                <Button size="sm" variant="outline" onClick={cancelGeneration} className="gap-2">
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={handleExport} disabled={!active} className="gap-2">
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
            </div>
          </div>

          {error && <p role="alert" className="m-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

          <div className="flex-1 overflow-auto p-4">
            {active?.messages.length ? (
              <div className="mx-auto max-w-4xl space-y-5">
                {active.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    copied={copiedId === message.id}
                    feedback={feedback[message.id]}
                    onCopy={() => copyMessage(message)}
                    onFeedback={(value) => setFeedback((current) => ({ ...current, [message.id]: value }))}
                  />
                ))}
                {streamingMessage && <TypingBubble content={streamingMessage} />}
                {send.isPending && !streamingMessage && <TypingIndicator />}
                <div ref={bottomRef} />
              </div>
            ) : (
              <CopilotEmptyState onSuggestion={submit} />
            )}
          </div>

          <div className="border-t border-border/70 p-4">
            <div className="mx-auto max-w-4xl space-y-3">
              {!active?.messages.length && <SuggestionRow onSuggestion={submit} />}
              <div className="flex gap-2">
                <Textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') submit();
                  }}
                  placeholder="Ask about risks, pricing, competitors, roadmap, investor readiness..."
                  aria-label="Ask StartupPilot Copilot"
                  className="min-h-20 resize-none"
                  disabled={isProjectDeleted}
                />
                <Button size="icon" className="h-20 w-12" onClick={() => submit()} disabled={!input.trim() || send.isPending || isProjectDeleted} aria-label="Send message">
                  {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Press Cmd/Ctrl + Enter to send. Copilot uses saved project context first.</p>
            </div>
          </div>
        </section>
      </div>
    </Card>
  );
}

function ConversationSidebar({
  conversations,
  activeId,
  search,
  loading,
  onSearchChange,
  onSearch,
  onNew,
  onSelect,
  onRename,
  onDelete,
  onPin,
}: {
  conversations: ConversationSummary[];
  activeId?: string;
  search: string;
  loading?: boolean;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onRename: (conversation: ConversationSummary) => void;
  onDelete: (id: string) => void;
  onPin: (conversation: ConversationSummary) => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="space-y-3 border-b border-border/70 p-4">
        <Button onClick={onNew} className="w-full gap-2">
          <Plus className="h-4 w-4" />
          New chat
        </Button>
        <div className="flex gap-2">
          <Input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search conversations" aria-label="Search conversations" />
          <Button size="icon" variant="outline" onClick={onSearch} aria-label="Search">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      <div className="flex-1 space-y-2 overflow-auto p-3">
        {conversations.length ? conversations.map((conversation) => (
          <button
            key={conversation.id}
            type="button"
            onClick={() => onSelect(conversation.id)}
            className={conversation.id === activeId ? 'w-full rounded-lg border border-primary/40 bg-primary/10 p-3 text-left' : 'w-full rounded-lg border border-border/70 bg-background/60 p-3 text-left hover:bg-muted/70'}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {conversation.isPinned && <Pin className="h-3.5 w-3.5 text-primary" />}
                  <p className="truncate text-sm font-medium">{conversation.title}</p>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{conversation.latestMessage?.content ?? 'No messages yet'}</p>
                <p className="mt-2 text-xs text-muted-foreground">{formatCopilotDate(conversation.updatedAt)}</p>
              </div>
              <ConversationMenu conversation={conversation} onRename={onRename} onDelete={onDelete} onPin={onPin} />
            </div>
          </button>
        )) : <p className="p-3 text-sm text-muted-foreground">No conversations yet.</p>}
      </div>
    </div>
  );
}

function ConversationMenu({
  conversation,
  onRename,
  onDelete,
  onPin,
}: {
  conversation: ConversationSummary;
  onRename: (conversation: ConversationSummary) => void;
  onDelete: (id: string) => void;
  onPin: (conversation: ConversationSummary) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <span role="button" tabIndex={0} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted" aria-label={`Open actions for ${conversation.title}`}>
          <MoreVertical className="h-4 w-4" />
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={(event) => { event.stopPropagation(); onPin(conversation); }}>
          {conversation.isPinned ? <PinOff className="mr-2 h-4 w-4" /> : <Pin className="mr-2 h-4 w-4" />}
          {conversation.isPinned ? 'Unpin' : 'Pin'}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={(event) => { event.stopPropagation(); onRename(conversation); }}>
          <Pencil className="mr-2 h-4 w-4" />
          Rename
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive" onClick={(event) => { event.stopPropagation(); onDelete(conversation.id); }}>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MessageBubble({
  message,
  copied,
  feedback,
  onCopy,
  onFeedback,
}: {
  message: Message;
  copied?: boolean;
  feedback?: 'up' | 'down';
  onCopy: () => void;
  onFeedback: (value: 'up' | 'down') => void;
}) {
  const isAssistant = message.role === 'assistant';
  return (
    <article className={isAssistant ? 'flex gap-3' : 'flex flex-row-reverse gap-3'} aria-label={isAssistant ? 'Copilot message' : 'User message'}>
      <div className={isAssistant ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary' : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground'}>
        {isAssistant ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
      </div>
      <div className={isAssistant ? 'max-w-[82%] rounded-lg border border-border/70 bg-background/80 p-4' : 'max-w-[82%] rounded-lg bg-primary p-4 text-primary-foreground'}>
        <MarkdownLite content={message.content} />
        {isAssistant && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="ghost" onClick={onCopy} className="h-8 gap-1.5">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button size="icon" variant={feedback === 'up' ? 'secondary' : 'ghost'} className="h-8 w-8" onClick={() => onFeedback('up')} aria-label="Thumbs up">
              <ThumbsUp className="h-3.5 w-3.5" />
            </Button>
            <Button size="icon" variant={feedback === 'down' ? 'secondary' : 'ghost'} className="h-8 w-8" onClick={() => onFeedback('down')} aria-label="Thumbs down">
              <ThumbsDown className="h-3.5 w-3.5" />
            </Button>
            {message.sources.length > 0 && <Badge variant="outline">{message.sources.length} sources</Badge>}
          </div>
        )}
      </div>
    </article>
  );
}

function TypingBubble({ content }: { content: string }) {
  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Bot className="h-4 w-4" />
      </div>
      <div className="max-w-[82%] rounded-lg border border-border/70 bg-background/80 p-4">
        <MarkdownLite content={content} />
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground" role="status" aria-live="polite">
      <Loader2 className="h-4 w-4 animate-spin" />
      Copilot is thinking...
    </div>
  );
}

function CopilotEmptyState({ onSuggestion }: { onSuggestion: (suggestion: string) => void }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center justify-center py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Bot className="h-7 w-7" />
      </div>
      <h3 className="mt-5 text-2xl font-semibold tracking-tight">Ask your startup copilot</h3>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
        Get answers grounded in your saved analyses, roadmap, reports, and health dashboard.
      </p>
      <SuggestionRow onSuggestion={onSuggestion} />
    </div>
  );
}

function SuggestionRow({ onSuggestion }: { onSuggestion: (suggestion: string) => void }) {
  return (
    <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {SUGGESTIONS.map((suggestion) => (
        <Button key={suggestion} variant="outline" className="h-auto justify-start whitespace-normal py-3 text-left" onClick={() => onSuggestion(suggestion)}>
          {suggestion}
        </Button>
      ))}
    </div>
  );
}

function MarkdownLite({ content }: { content: string }) {
  const blocks = content.split(/```/g);
  return (
    <div className="space-y-3 text-sm leading-6">
      {blocks.map((block, index) => index % 2 === 1
        ? <pre key={index} className="overflow-auto rounded-md bg-muted p-3 text-xs text-foreground"><code>{block.replace(/^\w+\n/, '')}</code></pre>
        : <FormattedText key={index} text={block} />)}
    </div>
  );
}

function FormattedText({ text }: { text: string }) {
  const lines = text.split('\n').filter((line) => line.trim().length > 0);
  const elements: React.ReactNode[] = [];
  let list: string[] = [];

  function flushList(key: string) {
    if (list.length) {
      elements.push(<ul key={key} className="list-disc space-y-1 pl-5">{list.map((item) => <li key={item}>{formatInline(item)}</li>)}</ul>);
      list = [];
    }
  }

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      list.push(trimmed.slice(2));
      return;
    }
    flushList(`list-${index}`);
    if (trimmed.startsWith('### ')) elements.push(<h4 key={index} className="font-semibold">{trimmed.slice(4)}</h4>);
    else if (trimmed.startsWith('## ')) elements.push(<h3 key={index} className="text-base font-semibold">{trimmed.slice(3)}</h3>);
    else elements.push(<p key={index}>{formatInline(trimmed)}</p>);
  });

  flushList('list-end');
  return <>{elements}</>;
}

function formatInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => part.startsWith('**') && part.endsWith('**')
    ? <strong key={index}>{part.slice(2, -2)}</strong>
    : <span key={index}>{part}</span>);
}

function chunkText(text: string) {
  const chunks: string[] = [];
  for (let index = 0; index < text.length; index += 24) chunks.push(text.slice(index, index + 24));
  return chunks;
}

function emptyConversation(id: string): Conversation {
  const now = new Date().toISOString();
  return { id, projectId: '', title: 'Copilot chat', isPinned: false, createdAt: now, updatedAt: now, messages: [] };
}

function summaryFromConversation(conversation: Conversation): ConversationSummary {
  return {
    id: conversation.id,
    projectId: conversation.projectId,
    title: conversation.title,
    isPinned: conversation.isPinned,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
    latestMessage: conversation.messages.at(-1) ? { content: conversation.messages.at(-1)!.content, createdAt: conversation.messages.at(-1)!.createdAt } : null,
  };
}

function upsertSummary(items: ConversationSummary[], conversationId: string, latestContent: string) {
  const now = new Date().toISOString();
  const existing = items.find((item) => item.id === conversationId);
  const next = existing
    ? items.map((item) => item.id === conversationId ? { ...item, latestMessage: { content: latestContent, createdAt: now }, updatedAt: now } : item)
    : [{ id: conversationId, projectId: '', title: 'Copilot chat', isPinned: false, createdAt: now, updatedAt: now, latestMessage: { content: latestContent, createdAt: now } }, ...items];
  return next.sort(sortConversations);
}

function sortConversations(a: ConversationSummary, b: ConversationSummary) {
  if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
}
