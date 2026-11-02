export function dateRange(input: { range: '7d' | '30d' | '90d' | '6m' | '1y' | 'custom'; from?: string; to?: string }) {
  const to = input.to ? new Date(input.to) : new Date();
  const from = input.from && input.range === 'custom' ? new Date(input.from) : new Date(to);
  if (input.range === '7d') from.setDate(to.getDate() - 7);
  if (input.range === '30d') from.setDate(to.getDate() - 30);
  if (input.range === '90d') from.setDate(to.getDate() - 90);
  if (input.range === '6m') from.setMonth(to.getMonth() - 6);
  if (input.range === '1y') from.setFullYear(to.getFullYear() - 1);
  return { from, to };
}

export function percentChange(current: number, previous: number) {
  if (!previous) return current ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export function formatAnalyticsDate(value: string | Date) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(value));
}
