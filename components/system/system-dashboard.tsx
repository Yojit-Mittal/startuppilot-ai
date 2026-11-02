'use client';

import Link from 'next/link';
import React, { Component, useState, type ErrorInfo, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Activity, AlertTriangle, CheckCircle2, Clock3, Database, FileText, HeartPulse, RefreshCw, Server, ShieldAlert, TimerReset } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { runDiagnostics } from '@/app/admin/actions';
import type { HealthCheck, SystemHealth } from '@/services/system';
import type { LogEntry, PerformanceMetric } from '@/services/system';

type PerformanceSummary = {
  metrics: PerformanceMetric[];
  queueHealth: { queuedJobs: number; failedJobs: number; state: 'healthy' | 'degraded' };
  errorRate: number;
  averageResponseTimeMs: number;
  aiLatencyMs: number;
  databaseLatencyMs: number;
  capturedAt: string;
};

type Diagnostics = Awaited<ReturnType<typeof runDiagnostics>>;

export class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Render boundary captured error', { message: error.message, stack: info.componentStack });
  }

  render() {
    if (this.state.failed) {
      return this.props.fallback ?? <FallbackPage statusCode={500} title="View unavailable" description="This part of the application could not be rendered." />;
    }

    return this.props.children;
  }
}

export function FallbackPage({ statusCode, title, description, actionHref = '/', actionLabel = 'Go home', onRetry }: { statusCode: string | number; title: string; description: string; actionHref?: string; actionLabel?: string; onRetry?: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{statusCode}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
        <div className="mt-6 flex justify-center gap-3">
          {onRetry && <Button onClick={onRetry}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
          <Button asChild variant={onRetry ? 'outline' : 'default'}><Link href={actionHref}>{actionLabel}</Link></Button>
        </div>
      </div>
    </main>
  );
}

export function MonitoringDashboard({ health, performance, logs }: { health: SystemHealth; performance: PerformanceSummary; logs: LogEntry[] }) {
  const [diagnostics, setDiagnostics] = useState<Diagnostics | null>(null);
  const diagnosticRun = useMutation({
    mutationFn: () => runDiagnostics(),
    onSuccess: setDiagnostics,
  });

  return (
    <div id="monitoring" className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SystemMetricCard label="Error Rate" value={`${performance.errorRate}%`} icon={ShieldAlert} tone={performance.errorRate > 0 ? 'warning' : 'success'} />
        <SystemMetricCard label="Average Response" value={`${performance.averageResponseTimeMs} ms`} icon={Clock3} />
        <SystemMetricCard label="AI Latency" value={`${performance.aiLatencyMs} ms`} icon={Activity} />
        <SystemMetricCard label="Database Latency" value={`${performance.databaseLatencyMs} ms`} icon={Database} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Card className="border-border/70 bg-card/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-base"><HeartPulse className="h-4 w-4 text-primary" />Monitoring Dashboard</CardTitle>
            <Button size="sm" variant="outline" disabled={diagnosticRun.isPending} onClick={() => diagnosticRun.mutate()}>
              <TimerReset className="mr-2 h-4 w-4" />Run diagnostics
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {health.checks.map((check) => <HealthStatusCard key={check.name} check={check} />)}
          </CardContent>
        </Card>
        <PerformanceCard performance={performance} diagnostics={diagnostics} />
      </div>

      <LogViewer logs={logs} />
    </div>
  );
}

export function HealthStatusCard({ check }: { check: HealthCheck }) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{check.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{check.detail}</p>
        </div>
        <StatusBadge state={check.state} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{check.latencyMs} ms</p>
    </div>
  );
}

export function SystemMetricCard({ label, value, icon: Icon, tone = 'default' }: { label: string; value: string; icon: React.ComponentType<{ className?: string }>; tone?: 'default' | 'success' | 'warning' }) {
  const toneClass = tone === 'success' ? 'bg-emerald-500/10 text-emerald-600' : tone === 'warning' ? 'bg-amber-500/10 text-amber-600' : 'bg-primary/10 text-primary';
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="flex items-center justify-between gap-4 p-5">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${toneClass}`}><Icon className="h-5 w-5" /></span>
      </CardContent>
    </Card>
  );
}

export function PerformanceCard({ performance, diagnostics }: { performance: PerformanceSummary; diagnostics: Diagnostics | null }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Server className="h-4 w-4 text-primary" />Queue Health</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <MiniMetric label="Queued" value={performance.queueHealth.queuedJobs.toString()} />
          <MiniMetric label="Failed" value={performance.queueHealth.failedJobs.toString()} />
        </div>
        <div className="space-y-2">
          {performance.metrics.map((metric) => (
            <div key={metric.name} className="flex items-center justify-between rounded-md border border-border/70 px-3 py-2 text-sm">
              <span>{metric.name.replaceAll('_', ' ')}</span>
              <span className="text-muted-foreground">{metric.averageMs} ms avg</span>
            </div>
          ))}
        </div>
        {diagnostics && (
          <div className="rounded-lg border border-border/70 bg-background/60 p-3">
            <p className="text-sm font-medium">Diagnostics</p>
            {diagnostics.recommendations.map((item) => <p key={item} className="mt-2 text-xs leading-5 text-muted-foreground">{item}</p>)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function LogViewer({ logs }: { logs: LogEntry[] }) {
  return (
    <Card id="logs" className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="flex items-center gap-2 text-base"><FileText className="h-4 w-4 text-primary" />Application Logs</CardTitle></CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th className="py-2 pr-4">Time</th><th className="pr-4">Level</th><th className="pr-4">Category</th><th>Message</th></tr></thead>
          <tbody>
            {logs.length ? logs.map((log) => (
              <tr key={log.id} className="border-t border-border/60">
                <td className="py-3 pr-4 text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="pr-4"><Badge variant={log.level === 'ERROR' || log.level === 'FATAL' ? 'destructive' : log.level === 'WARN' ? 'warning' : 'outline'}>{log.level}</Badge></td>
                <td className="pr-4">{log.category}</td>
                <td>{log.message}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">No application logs captured in this process.</td></tr>
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ state }: { state: HealthCheck['state'] }) {
  if (state === 'healthy') return <Badge variant="success" icon={<CheckCircle2 className="h-3 w-3" />}>Healthy</Badge>;
  if (state === 'degraded') return <Badge variant="warning" icon={<AlertTriangle className="h-3 w-3" />}>Degraded</Badge>;
  return <Badge variant="destructive" icon={<AlertTriangle className="h-3 w-3" />}>Unhealthy</Badge>;
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border border-border/70 bg-background/60 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div>;
}
