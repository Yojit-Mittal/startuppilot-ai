'use client';

import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Download,
  FileText,
  Loader2,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { exportAnalytics, getAnalytics } from '@/app/dashboard/projects/[id]/analytics/actions';
import { createJob } from '@/app/dashboard/jobs/actions';
import { formatAnalyticsDate } from '@/lib/analytics/utils';

type AnalyticsData = NonNullable<Awaited<ReturnType<typeof getAnalytics>>>;
type RangeKey = '7d' | '30d' | '90d' | '6m' | '1y' | 'custom';

const ranges: Array<{ value: RangeKey; label: string }> = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: '6m', label: '6 Months' },
  { value: '1y', label: '1 Year' },
  { value: 'custom', label: 'Custom' },
];

const colors = ['#2563eb', '#0f766e', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2'];

export function AnalyticsDashboard({ projectId, analytics, isProjectDeleted }: { projectId: string; analytics: AnalyticsData | null; isProjectDeleted?: boolean }) {
  const [data, setData] = useState(analytics);
  const [range, setRange] = useState<RangeKey>('30d');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setData(analytics);
  }, [analytics]);

  const refresh = useMutation({
    mutationFn: () => createJob({ projectId, jobType: 'AnalyticsSnapshot' }),
    onSuccess: async (result) => {
      if (!result.success) return setMessage({ tone: 'error', text: result.error });
      setMessage({ tone: 'success', text: 'Analytics refresh queued. The dashboard will update after the background job completes.' });
    },
    onError: (error) => {
      setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Failed to refresh analytics.' });
    },
  });

  const loadRange = useMutation({
    mutationFn: (nextRange: RangeKey) => getAnalytics(projectId, requestPayload(nextRange, from, to)),
    onSuccess: (next) => setData(next),
  });

  function changeRange(nextRange: RangeKey) {
    setRange(nextRange);
    loadRange.mutate(nextRange);
  }

  if (!data) {
    return (
      <Card className="border-border/70 bg-card/80 shadow-sm">
        <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <BarChart3 className="h-10 w-10 text-muted-foreground" />
          <div>
            <h2 className="text-lg font-semibold">Analytics are unavailable</h2>
            <p className="mt-1 text-sm text-muted-foreground">Refresh analytics after adding project analyses.</p>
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
            Refresh analytics
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div id="analytics-dashboard-root" className="space-y-6">
      <AnalyticsToolbar projectId={projectId} data={data} disabled={isProjectDeleted || refresh.isPending} refreshing={refresh.isPending} onRefresh={() => refresh.mutate()} />
      <FilterBar range={range} from={from} to={to} loading={loadRange.isPending} onRange={changeRange} onFrom={setFrom} onTo={setTo} onApply={() => loadRange.mutate(range)} />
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {data.kpis.slice(0, 4).map((kpi) => <KpiCard key={kpi.label} kpi={kpi} />)}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Best Area" value={data.bestPerformingArea?.area ?? 'No data'} caption={`${data.bestPerformingArea?.score ?? 0}/100`} icon={TrendingUp} />
        <MetricCard title="Weakest Area" value={data.weakestArea?.area ?? 'No data'} caption={`${data.weakestArea?.score ?? 0}/100`} icon={AlertTriangle} />
        <MetricCard title="Reports Generated" value={String(data.current?.reportCount ?? 0)} caption="Saved report snapshots" icon={FileText} />
        <MetricCard title="Analyses Completed" value={String(data.current?.analysisCount ?? 0)} caption="Total version count" icon={Activity} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <LineChartCard title="Health Score History" data={chartRows(data)} series={['Overall', 'Validation', 'Investor']} />
        <ScoreGauge score={data.current?.overallHealthScore ?? 0} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <AreaChartCard data={chartRows(data)} />
        <RadarChartCard data={data.radarData} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <BarChartCard data={data.radarData} />
        <DonutChartCard data={data.pieData} />
      </div>

      <Heatmap data={data.radarData} />

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <ActivityTimeline events={data.activity} />
        <InsightPanel insights={data.insights} />
      </div>
    </div>
  );
}

export function AnalyticsToolbar({ projectId, data, disabled, refreshing, onRefresh }: { projectId: string; data: AnalyticsData; disabled?: boolean; refreshing?: boolean; onRefresh: () => void }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Analytics</h2>
        <p className="text-sm text-muted-foreground">Interactive progress analytics from stored project data · {data.current ? formatAnalyticsDate(data.current.snapshotDate) : 'No snapshot'}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" disabled={disabled} onClick={onRefresh} className="gap-2">
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Refresh
        </Button>
        <ExportDialog projectId={projectId} data={data} />
      </div>
    </div>
  );
}

export function FilterBar({ range, from, to, loading, onRange, onFrom, onTo, onApply }: { range: RangeKey; from: string; to: string; loading?: boolean; onRange: (value: RangeKey) => void; onFrom: (value: string) => void; onTo: (value: string) => void; onApply: () => void }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {ranges.map((item) => (
            <Button key={item.value} size="sm" variant={range === item.value ? 'default' : 'outline'} onClick={() => onRange(item.value)}>
              {item.label}
            </Button>
          ))}
        </div>
        {range === 'custom' && (
          <div className="flex flex-wrap gap-2">
            <Input type="date" value={from} onChange={(event) => onFrom(event.target.value ? new Date(event.target.value).toISOString() : '')} aria-label="Analytics start date" />
            <Input type="date" value={to} onChange={(event) => onTo(event.target.value ? new Date(event.target.value).toISOString() : '')} aria-label="Analytics end date" />
            <Button onClick={onApply} disabled={loading}>{loading ? 'Loading' : 'Apply'}</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function KpiCard({ kpi }: { kpi: AnalyticsData['kpis'][number] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{kpi.label}</p>
          <TrendIndicator direction={kpi.direction} />
        </div>
        <p className="mt-3 text-3xl font-semibold">{kpi.current}</p>
        <p className="mt-1 text-xs text-muted-foreground">Previous {kpi.previous} · {kpi.change}% change</p>
      </CardContent>
    </Card>
  );
}

export function MetricCard({ title, value, caption, icon: Icon }: { title: string; value: string; caption: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{caption}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

export function TrendIndicator({ direction }: { direction: 'up' | 'down' | 'flat' }) {
  const Icon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : ArrowRight;
  return <Icon className={direction === 'up' ? 'h-4 w-4 text-emerald-600' : direction === 'down' ? 'h-4 w-4 text-destructive' : 'h-4 w-4 text-muted-foreground'} />;
}

export function LineChartCard({ title, data, series }: { title: string; data: Array<Record<string, string | number>>; series: string[] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent>
        <div role="img" aria-label={`${title} line chart`} className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              {series.map((name, index) => <Line key={name} type="monotone" dataKey={name} stroke={colors[index % colors.length]} strokeWidth={2} dot={false} />)}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function AreaChartCard({ data }: { data: Array<Record<string, string | number>> }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Roadmap Progress</CardTitle></CardHeader>
      <CardContent>
        <div role="img" aria-label="Roadmap progress area chart" className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <Tooltip />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="Roadmap" stroke="#0f766e" fill="#0f766e" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function RadarChartCard({ data }: { data: AnalyticsData['radarData'] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Performance Radar</CardTitle></CardHeader>
      <CardContent>
        <div role="img" aria-label="Performance radar chart" className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data}>
              <PolarGrid />
              <PolarAngleAxis dataKey="area" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar dataKey="score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.25} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function BarChartCard({ data }: { data: AnalyticsData['radarData'] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Area Scores</CardTitle></CardHeader>
      <CardContent>
        <div role="img" aria-label="Area score bar chart" className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="area" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="score" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function DonutChartCard({ data }: { data: AnalyticsData['pieData'] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Project Completeness</CardTitle></CardHeader>
      <CardContent>
        <div role="img" aria-label="Project completeness donut chart" className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={64} outerRadius={96} paddingAngle={2}>
                {data.map((entry, index) => <Cell key={entry.name} fill={index === 0 ? '#2563eb' : '#e2e8f0'} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function ScoreGauge({ score }: { score: number }) {
  const rotation = Math.max(-90, Math.min(90, score * 1.8 - 90));
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Score Gauge</CardTitle></CardHeader>
      <CardContent>
        <div role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} className="mx-auto flex max-w-72 flex-col items-center">
          <div className="relative h-36 w-72 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-72 rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500" />
            <div className="absolute left-8 right-8 top-8 h-56 rounded-full bg-card" />
            <div className="absolute bottom-0 left-1/2 h-1 w-28 origin-left rounded-full bg-foreground" style={{ transform: `rotate(${rotation}deg)` }} />
          </div>
          <p className="mt-2 text-4xl font-semibold">{score}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function Heatmap({ data }: { data: AnalyticsData['radarData'] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Score Heatmap</CardTitle></CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((item) => (
          <div key={item.area} className="rounded-lg border border-border/70 p-4">
            <div className="flex items-center justify-between">
              <p className="font-medium">{item.area}</p>
              <Badge variant={item.score >= 75 ? 'success' : item.score >= 55 ? 'warning' : 'destructive'}>{item.score}</Badge>
            </div>
            <div className="mt-3 h-2 rounded-full bg-muted">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${item.score}%` }} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function ActivityTimeline({ events }: { events: AnalyticsData['activity'] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Project Activity</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {events.length ? events.map((event) => (
          <div key={event.id} className="flex gap-3 rounded-md border border-border/70 p-3">
            <div className="mt-1 h-2 w-2 rounded-full bg-primary" />
            <div>
              <p className="text-sm font-medium">{event.name}</p>
              <p className="text-xs text-muted-foreground">{event.type} · {formatAnalyticsDate(event.createdAt)}</p>
            </div>
          </div>
        )) : <p className="text-sm text-muted-foreground">No activity events in this range.</p>}
      </CardContent>
    </Card>
  );
}

export function InsightPanel({ insights }: { insights: AnalyticsData['insights'] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader><CardTitle className="text-base">Insight Engine</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {insights.map((insight) => (
          <div key={insight.title} className="rounded-md border border-border/70 p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">{insight.title}</p>
              <Badge variant={insight.severity === 'Positive' ? 'success' : insight.severity === 'Critical' ? 'destructive' : insight.severity === 'Warning' ? 'warning' : 'secondary'}>{insight.severity}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{insight.detail}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function ExportDialog({ projectId, data }: { projectId: string; data: AnalyticsData }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const exportMutation = useMutation({
    mutationFn: (format: 'CSV' | 'PDF') => exportAnalytics(projectId, { format, range: '30d' }),
    onSuccess: (result) => {
      if (!result.success) return setError(result.error);
      downloadBase64(result.data.filename, result.data.mimeType, result.data.base64);
      setOpen(false);
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2"><Download className="h-4 w-4" />Export</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Export analytics</DialogTitle></DialogHeader>
        {error && <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        <div className="grid gap-3">
          <Button variant="outline" onClick={() => exportMutation.mutate('CSV')} disabled={exportMutation.isPending}>Download CSV</Button>
          <Button variant="outline" onClick={() => exportMutation.mutate('PDF')} disabled={exportMutation.isPending}>Download PDF</Button>
          <Button variant="outline" onClick={() => downloadPngSummary(data)}>Download PNG Summary</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function chartRows(data: AnalyticsData) {
  return data.chartData.map((row) => ({
    ...row,
    label: formatAnalyticsDate(row.date),
  }));
}

function requestPayload(range: RangeKey, from: string, to: string) {
  return { range, ...(range === 'custom' && from ? { from } : {}), ...(range === 'custom' && to ? { to } : {}) };
}

function downloadBase64(filename: string, mimeType: string, base64: string) {
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function downloadPngSummary(data: AnalyticsData) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('StartupPilot Analytics', 60, 80);
  ctx.font = '24px sans-serif';
  ctx.fillText(`Overall Score: ${data.current?.overallHealthScore ?? 0}`, 60, 150);
  ctx.fillText(`Validation: ${data.current?.validationScore ?? 0}`, 60, 205);
  ctx.fillText(`Market: ${data.current?.marketScore ?? 0}`, 60, 260);
  ctx.fillText(`Execution: ${data.current?.executionScore ?? 0}`, 60, 315);
  ctx.fillText(`Investor Readiness: ${data.current?.investorReadinessScore ?? 0}`, 60, 370);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '20px sans-serif';
  data.insights.slice(0, 5).forEach((insight, index) => {
    ctx.fillText(`${index + 1}. ${insight.title}`, 60, 460 + index * 42);
  });
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = 'analytics-summary.png';
  link.click();
}
