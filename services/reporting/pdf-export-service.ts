import { createElement } from 'react';
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';
import type { GeneratedReportSnapshot, ReportBlock } from './report-document';

export class PDFExportService {
  static async render(snapshot: GeneratedReportSnapshot) {
    return renderToBuffer(createElement(Document, { title: snapshot.meta.title, author: 'StartupPilot AI' }, [
      createElement(Page, { key: 'cover', size: 'A4', style: styles.cover }, [
        createElement(View, { key: 'brand', style: styles.logo }, createElement(Text, null, 'SP')),
        createElement(Text, { key: 'kicker', style: styles.kicker }, 'StartupPilot AI'),
        createElement(Text, { key: 'title', style: styles.coverTitle }, snapshot.meta.title),
        createElement(Text, { key: 'description', style: styles.coverDescription }, snapshot.meta.description),
        createElement(View, { key: 'meta', style: styles.coverMeta }, [
          createElement(Text, { key: 'project' }, snapshot.meta.projectName),
          createElement(Text, { key: 'type' }, snapshot.meta.reportLabel),
          createElement(Text, { key: 'date' }, new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(snapshot.meta.generatedAt))),
        ]),
      ]),
      ...snapshot.sections
        .filter((section) => section.title !== 'Cover Page')
        .map((section) => createElement(Page, { key: section.id, size: 'A4', style: styles.page }, [
          createElement(Text, { key: 'header', fixed: true, style: styles.header }, `${snapshot.meta.projectName} · ${snapshot.meta.reportLabel}`),
          createElement(Text, {
            key: 'footer',
            fixed: true,
            style: styles.footer,
            render: ({ pageNumber, totalPages }: { pageNumber: number; totalPages: number }) => `Page ${pageNumber} of ${totalPages}`,
          }),
          createElement(Text, { key: 'section-title', style: styles.sectionTitle }, section.title),
          section.summary ? createElement(Text, { key: 'summary', style: styles.summary }, section.summary) : null,
          ...section.blocks.map((block, index) => this.renderBlock(block, index)),
        ])),
    ]));
  }

  private static renderBlock(block: ReportBlock, index: number) {
    const children = [];
    if (block.title) children.push(createElement(Text, { key: 'title', style: styles.blockTitle }, block.title));

    if (block.type === 'paragraph') {
      children.push(createElement(Text, { key: 'paragraph', style: styles.paragraph }, block.content));
    } else if (block.type === 'list') {
      children.push(...block.items.map((item, itemIndex) => createElement(View, { key: `item-${itemIndex}`, style: styles.listItem }, [
        createElement(Text, { key: 'bullet', style: styles.bullet }, '•'),
        createElement(Text, { key: 'text', style: styles.listText }, item),
      ])));
    } else if (block.type === 'metrics') {
      children.push(createElement(View, { key: 'metrics', style: styles.metricsGrid }, block.metrics.map((metric) => createElement(View, { key: metric.label, style: styles.metricCard }, [
        createElement(Text, { key: 'label', style: styles.metricLabel }, metric.label),
        createElement(Text, { key: 'value', style: styles.metricValue }, metric.value),
      ]))));
    } else {
      children.push(createElement(View, { key: 'table', style: styles.table }, [
        createElement(View, { key: 'header', style: [styles.tableRow, styles.tableHeader] }, block.table.columns.map((column) => createElement(Text, { key: column, style: styles.tableCell }, column))),
        ...block.table.rows.map((row, rowIndex) => createElement(View, { key: `row-${rowIndex}`, style: styles.tableRow }, block.table.columns.map((_, cellIndex) => createElement(Text, { key: `${rowIndex}-${cellIndex}`, style: styles.tableCell }, row[cellIndex] ?? '')))),
      ]));
    }

    return createElement(View, { key: `block-${index}`, style: styles.block }, children);
  }
}

const styles = StyleSheet.create({
  cover: {
    backgroundColor: '#0f172a',
    color: '#ffffff',
    padding: 56,
  },
  logo: {
    width: 54,
    height: 54,
    borderRadius: 12,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 42,
  },
  kicker: {
    color: '#7dd3fc',
    fontSize: 11,
    letterSpacing: 1.4,
    marginBottom: 14,
    textTransform: 'uppercase',
  },
  coverTitle: {
    fontSize: 34,
    fontWeight: 700,
    lineHeight: 1.15,
    marginBottom: 18,
  },
  coverDescription: {
    color: '#cbd5e1',
    fontSize: 13,
    lineHeight: 1.55,
    marginBottom: 42,
  },
  coverMeta: {
    borderTopWidth: 1,
    borderTopColor: '#334155',
    color: '#e2e8f0',
    fontSize: 11,
    gap: 8,
    paddingTop: 20,
  },
  page: {
    color: '#172033',
    fontSize: 10,
    paddingBottom: 54,
    paddingHorizontal: 44,
    paddingTop: 58,
  },
  header: {
    color: '#64748b',
    fontSize: 8,
    left: 44,
    position: 'absolute',
    right: 44,
    top: 28,
  },
  footer: {
    bottom: 28,
    color: '#64748b',
    fontSize: 8,
    position: 'absolute',
    right: 44,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 10,
  },
  summary: {
    backgroundColor: '#eff6ff',
    borderLeftColor: '#2563eb',
    borderLeftWidth: 3,
    color: '#1e3a8a',
    fontSize: 10,
    lineHeight: 1.45,
    marginBottom: 16,
    padding: 10,
  },
  block: {
    marginBottom: 14,
  },
  blockTitle: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 6,
  },
  paragraph: {
    color: '#334155',
    fontSize: 10,
    lineHeight: 1.48,
  },
  listItem: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 5,
  },
  bullet: {
    color: '#2563eb',
    width: 10,
  },
  listText: {
    color: '#334155',
    flex: 1,
    lineHeight: 1.4,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricCard: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    borderRadius: 6,
    borderWidth: 1,
    padding: 8,
    width: '31%',
  },
  metricLabel: {
    color: '#64748b',
    fontSize: 7,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  metricValue: {
    color: '#0f172a',
    fontSize: 10,
    fontWeight: 700,
    lineHeight: 1.3,
  },
  table: {
    borderColor: '#cbd5e1',
    borderWidth: 1,
  },
  tableHeader: {
    backgroundColor: '#dbeafe',
  },
  tableRow: {
    borderBottomColor: '#e2e8f0',
    borderBottomWidth: 1,
    flexDirection: 'row',
  },
  tableCell: {
    borderRightColor: '#e2e8f0',
    borderRightWidth: 1,
    flex: 1,
    fontSize: 8,
    lineHeight: 1.35,
    padding: 6,
  },
});
