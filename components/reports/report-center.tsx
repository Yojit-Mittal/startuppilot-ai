'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Download, FileCode2, FileJson, FileText, Loader2, Printer, Sparkles, Table, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { COMPLETE_REPORT_SECTIONS, REPORT_SECTIONS, REPORT_TYPE_LABELS, defaultSectionsForReportType } from '@/lib/reporting/constants';
import { deleteReport, downloadReport } from '@/app/dashboard/projects/[id]/reports/actions';
import { createJob } from '@/app/dashboard/jobs/actions';
import type { ReportRequest } from '@/lib/reporting/validation';

type Report = {
  id: string;
  title: string;
  reportType: keyof typeof REPORT_TYPE_LABELS;
  description: string;
  fileFormat: ReportRequest['fileFormat'];
  status: string;
  generatedAt: string;
};

const formatOptions: Array<{ value: ReportRequest['fileFormat']; label: string; detail: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: 'PDF', label: 'PDF', detail: 'Board-ready document', icon: FileText },
  { value: 'DOCX', label: 'DOCX', detail: 'Editable Word file', icon: FileText },
  { value: 'HTML', label: 'HTML', detail: 'Styled web report', icon: FileCode2 },
  { value: 'Markdown', label: 'Markdown', detail: 'Portable text', icon: FileCode2 },
  { value: 'JSON', label: 'JSON', detail: 'Structured snapshot', icon: FileJson },
  { value: 'CSV', label: 'CSV', detail: 'Tabular extracts', icon: Table },
];

export function ReportCenter({ projectId, reports, isProjectDeleted }: { projectId: string; reports: Report[]; isProjectDeleted?: boolean }) {
  const [type, setType] = useState<ReportRequest['reportType']>('CompleteStartup');
  const [format, setFormat] = useState<ReportRequest['fileFormat']>('PDF');
  const [title, setTitle] = useState(REPORT_TYPE_LABELS.CompleteStartup);
  const [description, setDescription] = useState('A consolidated view of the startup’s saved intelligence, strategy, market signals, investor readiness, and execution plan.');
  const [selectedSections, setSelectedSections] = useState<string[]>([...COMPLETE_REPORT_SECTIONS]);
  const [localReports, setLocalReports] = useState(reports);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setLocalReports(reports);
  }, [reports]);

  const selectedTypeLabel = REPORT_TYPE_LABELS[type];
  const selectedFormat = formatOptions.find((option) => option.value === format) ?? formatOptions[0];
  const sectionPreview = useMemo(() => selectedSections.map((section, index) => ({ section, index: index + 1 })), [selectedSections]);

  const create = useMutation({
    mutationFn: () => createJob({ projectId, jobType: 'GenerateReport', metadata: { reportRequest: { title, description, reportType: type, fileFormat: format, sections: selectedSections } } }),
    onSuccess: (result) => {
      if (result.success) {
        setMessage({ tone: 'success', text: 'Report generation queued. You will be notified when the file is ready.' });
      } else {
        setMessage({ tone: 'error', text: result.error });
      }
    },
  });

  function handleTypeChange(value: ReportRequest['reportType']) {
    setType(value);
    setTitle(REPORT_TYPE_LABELS[value]);
    setSelectedSections(defaultSectionsForReportType(value));
  }

  function toggleSection(section: string) {
    setSelectedSections((current) => current.includes(section) ? current.filter((item) => item !== section) : [...current, section]);
  }

  return (
    <div className="space-y-6">
      <ReportToolbar onPrint={() => window.print()} />
      {message && (
        <p
          role="alert"
          className={message.tone === 'error'
            ? 'rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive'
            : 'rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700'}
        >
          {message.text}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <ReportSidebar
          type={type}
          format={format}
          title={title}
          description={description}
          sections={selectedSections}
          onType={handleTypeChange}
          onFormat={setFormat}
          onTitle={setTitle}
          onDescription={setDescription}
          onToggle={toggleSection}
        />

        <div className="space-y-6">
          <ReportPreview
            title={title}
            description={description}
            reportType={selectedTypeLabel}
            formatLabel={selectedFormat.label}
            sections={sectionPreview}
          />

          <div className="flex flex-col gap-3 rounded-lg border border-border/70 bg-card/80 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">Ready to generate</p>
              <p className="text-sm text-muted-foreground">{selectedSections.length} sections · {selectedFormat.detail}</p>
            </div>
            <Button disabled={create.isPending || isProjectDeleted || selectedSections.length === 0} onClick={() => create.mutate()} className="gap-2">
              {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {create.isPending ? 'Creating report' : 'Create report'}
            </Button>
          </div>

          <ReportHistoryTable
            projectId={projectId}
            reports={localReports}
            onDelete={(id) => setLocalReports((current) => current.filter((report) => report.id !== id))}
            onError={(text) => setMessage({ tone: 'error', text })}
            disabled={isProjectDeleted}
          />
        </div>
      </div>
    </div>
  );
}

export function ReportToolbar({ onPrint }: { onPrint: () => void }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
        <p className="text-sm text-muted-foreground">Generate export-ready documents from saved startup intelligence.</p>
      </div>
      <Button variant="outline" onClick={onPrint} className="gap-2 sm:w-auto">
        <Printer className="h-4 w-4" />
        Print preview
      </Button>
    </div>
  );
}

export function ReportSidebar({
  type,
  format,
  title,
  description,
  sections,
  onType,
  onFormat,
  onTitle,
  onDescription,
  onToggle,
}: {
  type: ReportRequest['reportType'];
  format: ReportRequest['fileFormat'];
  title: string;
  description: string;
  sections: string[];
  onType: (value: ReportRequest['reportType']) => void;
  onFormat: (value: ReportRequest['fileFormat']) => void;
  onTitle: (value: string) => void;
  onDescription: (value: string) => void;
  onToggle: (section: string) => void;
}) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Report builder</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Input value={title} onChange={(event) => onTitle(event.target.value)} aria-label="Report title" />
          <Textarea value={description} onChange={(event) => onDescription(event.target.value)} aria-label="Report description" className="min-h-24" />
        </div>

        <div className="grid gap-3">
          <Select value={type} onValueChange={(value) => onType(value as ReportRequest['reportType'])}>
            <SelectTrigger aria-label="Report type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(REPORT_TYPE_LABELS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={format} onValueChange={(value) => onFormat(value as ReportRequest['fileFormat'])}>
            <SelectTrigger aria-label="Export format">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {formatOptions.map((option) => <SelectItem key={option.value} value={option.value}>{option.label} · {option.detail}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Sections</legend>
          <div className="max-h-[420px] space-y-2 overflow-auto pr-1">
            {REPORT_SECTIONS.map((section) => (
              <label key={section} className="flex items-start gap-3 rounded-md border border-border/60 bg-background/50 p-2 text-sm">
                <Checkbox checked={sections.includes(section)} onCheckedChange={() => onToggle(section)} aria-label={section} />
                <span className="leading-4">{section}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </CardContent>
    </Card>
  );
}

export function ReportPreview({
  title,
  description,
  reportType,
  formatLabel,
  sections,
}: {
  title: string;
  description: string;
  reportType: string;
  formatLabel: string;
  sections: Array<{ section: string; index: number }>;
}) {
  return (
    <Card aria-label="Live report preview" className="overflow-hidden border-border/70 bg-card/80 shadow-sm">
      <div className="bg-slate-950 p-6 text-white">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-300 font-bold text-slate-950">SP</div>
          <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/10">{formatLabel}</Badge>
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-200">{reportType}</p>
        <h3 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight">{title || 'Untitled report'}</h3>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">{description}</p>
      </div>
      <CardContent className="grid gap-3 p-5 sm:grid-cols-2">
        {sections.map((item) => (
          <div key={`${item.index}-${item.section}`} className="flex items-center gap-3 rounded-md border border-border/70 bg-background/70 p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">{item.index}</span>
            <span className="text-sm font-medium">{item.section}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function DownloadButton({ projectId, report, onError }: { projectId: string; report: Report; onError: (message: string) => void }) {
  const download = useMutation({
    mutationFn: () => downloadReport(projectId, report.id),
    onSuccess: (result) => {
      if (!result.success) return onError(result.error);
      const bytes = Uint8Array.from(atob(result.data.base64), (character) => character.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: result.data.mimeType }));
      const link = document.createElement('a');
      link.href = url;
      link.download = result.data.filename;
      link.click();
      URL.revokeObjectURL(url);
    },
  });

  return (
    <Button size="sm" variant="outline" disabled={download.isPending} onClick={() => download.mutate()} className="gap-1.5">
      {download.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
      {download.isPending ? 'Preparing' : 'Download'}
    </Button>
  );
}

export function ReportHistoryTable({
  projectId,
  reports,
  onDelete,
  onError,
  disabled,
}: {
  projectId: string;
  reports: Report[];
  onDelete: (id: string) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Report history</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {reports.length ? reports.map((report) => (
          <ReportCard key={report.id} projectId={projectId} report={report} onDelete={onDelete} onError={onError} disabled={disabled} />
        )) : <p className="text-sm text-muted-foreground">No reports have been generated.</p>}
      </CardContent>
    </Card>
  );
}

export function ReportCard({
  projectId,
  report,
  onDelete,
  onError,
  disabled,
}: {
  projectId: string;
  report: Report;
  onDelete: (id: string) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}) {
  const remove = useMutation({
    mutationFn: () => deleteReport(projectId, report.id),
    onSuccess: (result) => result.success ? onDelete(report.id) : onError(result.error),
  });

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border/70 bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{report.title}</p>
          <Badge variant={report.status === 'Ready' ? 'success' : 'destructive'}>{report.status}</Badge>
          <Badge variant="outline">{report.fileFormat}</Badge>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{REPORT_TYPE_LABELS[report.reportType]} · {new Date(report.generatedAt).toLocaleDateString()}</p>
        {report.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{report.description}</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        <DownloadButton projectId={projectId} report={report} onError={onError} />
        <Button size="icon" variant="ghost" disabled={disabled || remove.isPending} aria-label={`Delete ${report.title}`} onClick={() => remove.mutate()}>
          {remove.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4 text-destructive" />}
        </Button>
      </div>
    </div>
  );
}
