"use client";

const checks = [
  ["8+ characters", (value: string) => value.length >= 8],
  ["Uppercase", (value: string) => /[A-Z]/.test(value)],
  ["Lowercase", (value: string) => /[a-z]/.test(value)],
  ["Number", (value: string) => /[0-9]/.test(value)],
  ["Special character", (value: string) => /[^A-Za-z0-9]/.test(value)],
] as const;

export function PasswordStrength({ value }: { value: string }) {
  const score = checks.filter(([, check]) => check(value)).length;
  const label = score <= 2 ? "Needs work" : score === 3 || score === 4 ? "Almost there" : "Strong password";
  return <div className="space-y-2" aria-live="polite"><div className="flex gap-1.5" aria-label={`Password strength: ${score} of 5`} role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={score}>{checks.map(([name, check]) => <span key={name} className={`h-1.5 flex-1 rounded-full transition-colors ${check(value) ? "bg-emerald-400" : "bg-white/10"}`} />)}</div><div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-white/45">{checks.map(([name, check]) => <span key={name} className={check(value) ? "text-emerald-300" : ""}>{check(value) ? "✓" : "○"} {name}</span>)}</div>{value && <p className="text-[11px] text-white/50">{label}</p>}</div>;
}
