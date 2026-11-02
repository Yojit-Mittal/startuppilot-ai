export const PRIORITY_COLORS = {
  High: 'text-red-500 bg-red-500/10 border-red-500/20',
  Medium: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
  Low: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
} as const;

export const STATUS_COLORS = {
  Todo: 'text-muted-foreground bg-muted/50',
  InProgress: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  Done: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
} as const;

export const RISK_COLORS = {
  High: 'text-red-500',
  Medium: 'text-amber-500',
  Low: 'text-emerald-500',
} as const;

export const VIEW_MODES = ['list', 'timeline', 'kanban'] as const;
export type ViewMode = typeof VIEW_MODES[number];
