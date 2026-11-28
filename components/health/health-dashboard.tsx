'use client';

import { useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Gauge,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { getHealthDashboard } from '@/app/dashboard/projects/[id]/health/actions';
import { createJob } from '@/app/dashboard/jobs/actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatHealthDate } from '@/lib/health/utils';

type HealthDashboardData = NonNullable<Awaited<ReturnType<typeof getHealthDashboard>>>;
type HealthInsight = HealthDashboardData['insights'][number];
type CompletionItem = HealthDashboardData['completion']['items'][number];

export function StartupHealthDashboard({
  projectId,
  dashboard,
  isProjectDeleted,
}: {
  projectId: string;
  dashboard: HealthDashboardData | null;
  isProjectDeleted?: boolean;
}) {
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const refresh = useMutation({
    mutationFn: () => createJob({ projectId, jobType: 'HealthScoreRefresh' }),
    onSuccess: async (result) => {
      if (!result.success) {
        setMessage({ tone: 'error', text: result.error });
        return;
      }
      setMessage({ tone: 'success', text: 'Health refresh queued. The dashboard will update after the background job completes.' });
    },
    onError: (error) => {
      setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Failed to refresh health.' });
    },
  });

  if (!dashboard) {
    return (
      <Card className="border-border/70 bg-card/80 shadow-sm">
        <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <Gauge className="h-10 w-10 text-muted-foreground" />
          <div>
            <h2 className="text-lg font-semibold">Startup health is unavailable</h2>
            <p className="mt-1 text-sm text-muted-foreground">Add startup analyses first, then refresh this dashboard.</p>
          </div>
          {message && (
            <p
              role="alert"
              className={
                message.tone === 'error'
                  ? 'rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive'
                  : 'rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700'
              }
            >
              {message.text}
            </p>
          )}
          <Button disabled={refresh.isPending || isProjectDeleted} onClick={() => refresh.mutate()} className="gap-2">
            {refresh.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh health
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <HealthToolbar dashboard={dashboard} disabled={isProjectDeleted || refresh.isPending} onRefresh={() => refresh.mutate()} isRefreshing={refresh.isPending} />
      {message && (
        <p
          role="alert"
          className={
            message.tone === 'error'
              ? 'rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive'
              : 'rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700'
          }
        >
          {message.text}
        </p>
      )}
      <ExecutiveSummary dashboard={dashboard} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <HealthScoreCard title="Overall Health" value={dashboard.scores.overallHealthScore} caption={dashboard.status.startupReadiness} icon={Gauge} />
        <HealthScoreCard title="Investment Readiness" value={dashboard.scores.investorReadinessScore} caption={dashboard.status.investmentReadiness} icon={ShieldCheck} />
        <HealthScoreCard title="Execution Progress" value={dashboard.scores.executionScore} caption={dashboard.status.executionProgress} icon={Activity} />
        <HealthScoreCard title="Market Readiness" value={dashboard.scores.marketScore} caption={dashboard.status.marketReadiness} icon={TrendingUp} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <RadarChartCard data={dashboard.radarData} />
        <ReadinessGauge score={dashboard.scores.overallHealthScore} riskLevel={dashboard.status.riskLevel} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboard.trendCards.map((trend) => <TrendCard key={trend.label} trend={trend} />)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <HealthTimeline data={dashboard.timeline} />
        <CompletionTracker items={dashboard.completion.items} percentage={dashboard.completion.percentage} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <RiskHeatmap items={dashboard.riskHeatmap} />
        <div className="space-y-4">
          {dashboard.insights.slice(0, 5).map((insight) => <InsightCard key={insight.title} insight={insight} />)}
        </div>
      </div>
      <DecisionPanel dashboard={dashboard} />
      <ProjectTimeline dashboard={dashboard} />
    </div>
  );
}

export function HealthToolbar({
  dashboard,
  disabled,
  isRefreshing,
  onRefresh,
}: {
  dashboard: HealthDashboardData;
  disabled?: boolean;
  isRefreshing?: boolean;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Startup Health</h2>
        <p className="text-sm text-muted-foreground">Decision intelligence from saved analyses only · Calculated {formatHealthDate(dashboard.snapshot.lastCalculatedAt)}</p>
      </div>
      <Button variant="outline" disabled={disabled} onClick={onRefresh} className="gap-2">
        {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        Refresh health
      </Button>
    </div>
  );
}

export function ExecutiveSummary({ dashboard }: { dashboard: HealthDashboardData }) {
  return (
    <Card className="overflow-hidden border-border/70 bg-card/80 shadow-sm">
      <div className="grid gap-6 bg-slate-950 p-6 text-white lg:grid-cols-[1fr_280px]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-200">Executive dashboard</p>
          <h3 className="mt-3 text-3xl font-semibold tracking-tight">{dashboard.project.startupName}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{dashboard.project.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/10">{dashboard.project.industry}</Badge>
            <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/10">{dashboard.project.startupStage}</Badge>
            <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/10">{dashboard.project.country}</Badge>
          </div>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/10 p-4">
          <p className="text-sm text-slate-300">Risk level</p>
          <p className="mt-2 text-3xl font-semibold">{dashboard.status.riskLevel}</p>
          <p className="mt-3 text-sm text-slate-300">Growth potential: {dashboard.status.growthPotential}</p>
        </div>
      </div>
    </Card>
  );
}

export function HealthScoreCard({ title, value, caption, icon: Icon }: { title: string; value: number; caption: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-muted">
          <div className="h-2 rounded-full bg-primary" style={{ width: `${value}%` }} />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{caption}</p>
      </CardContent>
    </Card>
  );
}

export function ReadinessGauge({ score, riskLevel }: { score: number; riskLevel: string }) {
  const rotation = Math.max(-90, Math.min(90, score * 1.8 - 90));
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Readiness Gauge</CardTitle>
      </CardHeader>
      <CardContent>
        <div role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label="Overall startup readiness score" className="mx-auto flex max-w-72 flex-col items-center">
          <div className="relative h-36 w-72 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-72 rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500" />
            <div className="absolute left-8 right-8 top-8 h-56 rounded-full bg-card" />
            <div className="absolute bottom-0 left-1/2 h-1 w-28 origin-left rounded-full bg-slate-950" style={{ transform: `rotate(${rotation}deg)` }} />
          </div>
          <p className="mt-2 text-4xl font-semibold">{score}</p>
          <p className="text-sm text-muted-foreground">Risk level: {riskLevel}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function RadarChartCard({ data }: { data: HealthDashboardData['radarData'] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Score Radar</CardTitle>
      </CardHeader>
      <CardContent>
        <div role="img" aria-label="Radar chart comparing validation, market, competition, strategy, investor, and execution scores" className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data}>
              <PolarGrid />
              <PolarAngleAxis dataKey="area" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar name="Score" dataKey="score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.25} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <ul className="sr-only">
          {data.map((item) => <li key={item.area}>{item.area}: {item.score}</li>)}
        </ul>
      </CardContent>
    </Card>
  );
}

export function TrendCard({ trend }: { trend: HealthDashboardData['trendCards'][number] }) {
  const Icon = trend.direction === 'up' ? ArrowUpRight : trend.direction === 'down' ? ArrowDownRight : ArrowRight;
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{trend.label}</p>
          <Icon className={trend.direction === 'down' ? 'h-4 w-4 text-destructive' : trend.direction === 'up' ? 'h-4 w-4 text-emerald-600' : 'h-4 w-4 text-muted-foreground'} />
        </div>
        <p className="mt-2 text-2xl font-semibold">{trend.value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{trend.delta > 0 ? '+' : ''}{trend.delta} since last snapshot</p>
      </CardContent>
    </Card>
  );
}

export function HealthTimeline({ data }: { data: HealthDashboardData['timeline'] }) {
  const chartData = useMemo(() => data.map((item) => ({ ...item, label: new Date(item.date).toLocaleDateString() })), [data]);
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Health Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div role="img" aria-label="Area chart showing startup health score history" className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <Tooltip />
              <Area type="monotone" dataKey="Overall" stroke="#2563eb" fill="url(#healthGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function RiskHeatmap({ items }: { items: HealthDashboardData['riskHeatmap'] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Risk Heatmap</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.area} className="rounded-lg border border-border/70 p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">{item.area}</p>
              <Badge variant={item.level === 'Critical' || item.level === 'High' ? 'destructive' : item.level === 'Medium' ? 'warning' : 'success'}>{item.level}</Badge>
            </div>
            <div className="mt-3 h-2 rounded-full bg-muted">
              <div className="h-2 rounded-full bg-destructive" style={{ width: `${item.risk}%` }} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{item.driver}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function CompletionTracker({ items, percentage }: { items: CompletionItem[]; percentage: number }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Completion Tracker</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Project completeness</span>
            <span>{percentage}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-muted">
            <div className="h-2 rounded-full bg-primary" style={{ width: `${percentage}%` }} />
          </div>
        </div>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3 rounded-md border border-border/70 p-3">
              <div className="flex items-center gap-3">
                {item.completed ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4 text-amber-500" />}
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.count} record{item.count === 1 ? '' : 's'}</p>
                </div>
              </div>
              <Badge variant={item.completed ? 'success' : 'outline'}>{item.weight}%</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function InsightCard({ insight }: { insight: HealthInsight }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-medium">{insight.title}</h3>
              <Badge variant={insight.priority === 'High' ? 'destructive' : insight.priority === 'Medium' ? 'warning' : 'secondary'}>{insight.priority}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{insight.recommendation}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DecisionPanel({ dashboard }: { dashboard: HealthDashboardData }) {
  const groups = [
    ['Top Strengths', dashboard.decisions.topStrengths],
    ['Top Weaknesses', dashboard.decisions.topWeaknesses],
    ['Critical Risks', dashboard.decisions.criticalRisks],
    ['Immediate Actions', dashboard.decisions.immediateActions],
    ['Quick Wins', dashboard.decisions.quickWins],
    ['Long-Term Priorities', dashboard.decisions.longTermPriorities],
  ] as const;

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Decision Center</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map(([title, items]) => (
          <div key={title} className="rounded-lg border border-border/70 p-4">
            <h3 className="text-sm font-semibold">{title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {items.map((item) => <li key={item} className="flex gap-2"><Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{item}</li>)}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function ProjectTimeline({ dashboard }: { dashboard: HealthDashboardData }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Project Timeline</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-3">
          {dashboard.activity.recentActivity.map((item) => (
            <div key={`${item.label}-${item.date}`} className="flex items-start gap-3 rounded-md border border-border/70 p-3">
              <div className="mt-1 h-2 w-2 rounded-full bg-primary" />
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{formatHealthDate(item.date)}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <HealthScoreCard title="Version Count" value={Math.min(dashboard.activity.versionCount, 100)} caption={`${dashboard.activity.versionCount} saved analysis versions`} icon={Activity} />
          <HealthScoreCard title="Reports Generated" value={Math.min(dashboard.activity.reportsGenerated.length * 10, 100)} caption={`${dashboard.activity.reportsGenerated.length} export snapshots`} icon={FileReportIcon} />
        </div>
      </CardContent>
    </Card>
  );
}

function FileReportIcon({ className }: { className?: string }) {
  return <ShieldCheck className={className} />;
}
