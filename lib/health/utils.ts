export function clampScore(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function scoreTone(score: number) {
  if (score >= 80) return 'Strong';
  if (score >= 65) return 'Healthy';
  if (score >= 45) return 'Watch';
  return 'At risk';
}

export function riskLevelFromScore(score: number) {
  if (score >= 75) return 'Low';
  if (score >= 55) return 'Medium';
  if (score >= 35) return 'High';
  return 'Critical';
}

export function formatHealthDate(value: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}
