import type { AnalyticsEvent, AnalyticsSnapshot } from '@prisma/client';

export type AnalyticsExportPayload = {
  filename: string;
  mimeType: string;
  base64: string;
};

export class AnalyticsExportService {
  static csv(snapshots: AnalyticsSnapshot[], events: AnalyticsEvent[]): AnalyticsExportPayload {
    const rows = [
      ['type', 'date', 'metric', 'value'],
      ...snapshots.flatMap((snapshot) => [
        ['snapshot', snapshot.snapshotDate.toISOString(), 'overallHealthScore', snapshot.overallHealthScore],
        ['snapshot', snapshot.snapshotDate.toISOString(), 'validationScore', snapshot.validationScore],
        ['snapshot', snapshot.snapshotDate.toISOString(), 'marketScore', snapshot.marketScore],
        ['snapshot', snapshot.snapshotDate.toISOString(), 'executionScore', snapshot.executionScore],
        ['snapshot', snapshot.snapshotDate.toISOString(), 'projectCompleteness', snapshot.projectCompleteness],
      ]),
      ...events.map((event) => ['event', event.createdAt.toISOString(), event.eventType, event.eventName]),
    ];

    return this.payload('analytics.csv', 'text/csv', rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n'));
  }

  static pdf(current: AnalyticsSnapshot | null, insights: Array<{ title: string; detail: string }>): AnalyticsExportPayload {
    const lines = [
      'StartupPilot Analytics',
      current ? `Overall score: ${current.overallHealthScore}` : 'No snapshot available',
      current ? `Validation: ${current.validationScore}` : '',
      current ? `Market: ${current.marketScore}` : '',
      current ? `Execution: ${current.executionScore}` : '',
      '',
      'Insights',
      ...insights.map((insight) => `- ${insight.title}: ${insight.detail}`),
    ].filter(Boolean);

    return this.payload('analytics.pdf', 'application/pdf', this.simplePdf(lines));
  }

  private static payload(filename: string, mimeType: string, data: string | Uint8Array): AnalyticsExportPayload {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    return { filename, mimeType, base64: Buffer.from(bytes).toString('base64') };
  }

  private static simplePdf(lines: string[]) {
    const escapedLines = lines.map((line) => line.replace(/[()\\]/g, '\\$&'));
    const stream = [
      'BT',
      '/F1 12 Tf',
      '50 780 Td',
      ...escapedLines.flatMap((line, index) => [`${index === 0 ? '' : '0 -18 Td'}(${line.slice(0, 100)}) Tj`]),
      'ET',
    ].join('\n');
    const objects = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
      '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
      `5 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
    ];
    let body = '%PDF-1.4\n';
    const offsets = [0];
    for (const object of objects) {
      offsets.push(body.length);
      body += `${object}\n`;
    }
    const xrefOffset = body.length;
    body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    body += offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n `).join('\n');
    body += `\ntrailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    return body;
  }
}
