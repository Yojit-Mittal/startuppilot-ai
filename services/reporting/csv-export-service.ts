import type { GeneratedReportSnapshot } from './report-document';

const csvEscape = (value: string) => `"${value.replaceAll('"', '""')}"`;

export class CSVExportService {
  static render(snapshot: GeneratedReportSnapshot) {
    const rows = [['section', 'type', 'label', 'value']];

    for (const section of snapshot.sections) {
      for (const block of section.blocks) {
        if (block.type === 'metrics') {
          for (const metric of block.metrics) rows.push([section.title, 'metric', metric.label, metric.value]);
        }

        if (block.type === 'list') {
          block.items.forEach((item, index) => rows.push([section.title, 'list', `${block.title ?? 'Item'} ${index + 1}`, item]));
        }

        if (block.type === 'table') {
          for (const row of block.table.rows) {
            rows.push([section.title, 'table', block.title ?? block.table.columns.join(' / '), row.join(' | ')]);
          }
        }
      }
    }

    return rows.map((row) => row.map((value) => csvEscape(String(value))).join(',')).join('\n');
  }
}
