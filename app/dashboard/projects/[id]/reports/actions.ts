'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth/session';
import { ProjectRepository } from '@/repositories/project-repository';
import { ReportRepository } from '@/repositories/report-repository';
import { reportRequestSchema } from '@/lib/reporting/validation';
import {
  CSVExportService,
  DOCXExportService,
  HTMLExportService,
  MarkdownExportService,
  PDFExportService,
  ReportBuilderService,
  ReportDocumentBuilder,
  ReportStorageService,
  type GeneratedReportSnapshot,
} from '@/services/reporting';
import { refreshHealthAfterMutation } from '@/services/health';
import { NotificationService } from '@/services/notifications';
import { ActivityRepository } from '@/repositories/activity-repository';

async function verifyProjectAccess(projectId: string) {
  const user = await requireAuth();
  const project = await ProjectRepository.findByIdForUser(user.id, projectId);
  if (!project) throw new Error('Project not found or access denied');
  return { user, project };
}

async function verifyProjectWriteAccess(projectId: string) {
  const user = await requireAuth();
  const project = await ProjectRepository.findByIdForUser(user.id, projectId, 'WRITE');
  if (!project) throw new Error('Project not found or access denied');
  return { user, project };
}

export async function generateReport(projectId: string, input: unknown) {
  try {
    await verifyProjectWriteAccess(projectId);
    const request = reportRequestSchema.parse(input);
    const data = await ReportBuilderService.collect(projectId);
    const snapshot = ReportDocumentBuilder.build(data, request);
    const report = await ReportRepository.create(projectId, {
      title: request.title,
      reportType: request.reportType,
      description: request.description || `Sections: ${request.sections.join(', ')}`,
      fileFormat: request.fileFormat,
      status: 'Ready',
      snapshot,
    });
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const, data: serializeReport(report) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to generate report' };
  }
}

export async function getReports(projectId: string) {
  try {
    await verifyProjectAccess(projectId);
    const reports = await ReportRepository.list(projectId);
    return reports.map(serializeReport);
  } catch { return []; }
}

export async function downloadReport(projectId: string, reportId: string) {
  try {
    const { user } = await verifyProjectAccess(projectId);
    const report = await ReportRepository.findForProject(reportId, projectId);
    if (!report) throw new Error('Report not found or access denied');
    const snapshot = parseSnapshot(report.snapshot);
    const stem = report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    let payload;
    if (report.fileFormat === 'PDF') payload = ReportStorageService.toPayload(`${stem}.pdf`, 'application/pdf', await PDFExportService.render(snapshot));
    else if (report.fileFormat === 'DOCX') payload = ReportStorageService.toPayload(`${stem}.docx`, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', await DOCXExportService.render(snapshot));
    else if (report.fileFormat === 'JSON') payload = ReportStorageService.toPayload(`${stem}.json`, 'application/json', JSON.stringify(snapshot, null, 2));
    else if (report.fileFormat === 'CSV') payload = ReportStorageService.toPayload(`${stem}.csv`, 'text/csv', CSVExportService.render(snapshot));
    else if (report.fileFormat === 'HTML') payload = ReportStorageService.toPayload(`${stem}.html`, 'text/html', HTMLExportService.render(snapshot));
    else payload = ReportStorageService.toPayload(`${stem}.md`, 'text/markdown', MarkdownExportService.render(snapshot));
    await ActivityRepository.create({ userId: user.id, projectId, eventType: 'Report Exported', message: `${report.title} was exported as ${report.fileFormat}.`, metadata: { reportId } });
    await NotificationService.success(user.id, 'Export completed', `${report.title} was exported as ${report.fileFormat}.`, `/dashboard/projects/${projectId}?tab=reports`, { projectId, reportId });
    return { success: true as const, data: payload };
  } catch (error) { return { success: false as const, error: error instanceof Error ? error.message : 'Failed to download report' }; }
}

export async function deleteReport(projectId: string, reportId: string) {
  try { await verifyProjectWriteAccess(projectId); await ReportRepository.delete(reportId, projectId); await refreshHealthAfterMutation(projectId); revalidatePath(`/dashboard/projects/${projectId}`); return { success: true as const }; }
  catch (error) { return { success: false as const, error: error instanceof Error ? error.message : 'Failed to delete report' }; }
}

function serializeReport<T extends { generatedAt: Date; createdAt: Date; updatedAt: Date; snapshot?: unknown }>(report: T) {
  const rest = Object.fromEntries(Object.entries(report).filter(([key]) => key !== 'snapshot')) as Omit<T, 'snapshot'>;
  return {
    ...rest,
    generatedAt: report.generatedAt.toISOString(),
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
  };
}

function parseSnapshot(value: unknown): GeneratedReportSnapshot {
  if (!value || typeof value !== 'object') throw new Error('This report does not contain a saved export snapshot. Create a new report to export it.');
  const snapshot = value as GeneratedReportSnapshot;
  if (!snapshot.meta || !Array.isArray(snapshot.sections)) throw new Error('This report snapshot is invalid. Create a new report to export it.');
  return snapshot;
}
