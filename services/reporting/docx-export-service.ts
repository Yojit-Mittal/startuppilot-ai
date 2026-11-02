import { AlignmentType, BorderStyle, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import type { GeneratedReportSnapshot, ReportBlock } from './report-document';

const text = (value: string, options: { bold?: boolean; size?: number; color?: string } = {}) => new TextRun({ text: value, ...options });
type DocxHeadingLevel = (typeof HeadingLevel)[keyof typeof HeadingLevel];

const paragraph = (value: string, options: { heading?: DocxHeadingLevel; spacingAfter?: number; bold?: boolean } = {}) => new Paragraph({
  heading: options.heading,
  spacing: { after: options.spacingAfter ?? 180 },
  children: [text(value, { bold: options.bold })],
});

const cell = (value: string, isHeader = false) => new TableCell({
  shading: isHeader ? { fill: 'EAF2FF' } : undefined,
  margins: { top: 120, bottom: 120, left: 120, right: 120 },
  children: [new Paragraph({ children: [text(value, { bold: isHeader })] })],
});

export class DOCXExportService {
  static async render(snapshot: GeneratedReportSnapshot) {
    const children: Array<Paragraph | Table> = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 220 },
        children: [text(snapshot.meta.title, { bold: true, size: 44, color: '172554' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 360 },
        children: [text(`${snapshot.meta.projectName} · ${snapshot.meta.reportLabel}`, { size: 22, color: '475569' })],
      }),
      paragraph(snapshot.meta.description),
    ];

    for (const section of snapshot.sections) {
      children.push(paragraph(section.title, { heading: HeadingLevel.HEADING_1, spacingAfter: 120 }));
      if (section.summary) children.push(paragraph(section.summary));
      for (const block of section.blocks) children.push(...this.renderBlock(block));
    }

    return Packer.toBuffer(new Document({
      creator: 'StartupPilot AI',
      description: snapshot.meta.description,
      title: snapshot.meta.title,
      sections: [{ children }],
    }));
  }

  private static renderBlock(block: ReportBlock): Array<Paragraph | Table> {
    const children: Array<Paragraph | Table> = [];
    if (block.title) children.push(paragraph(block.title, { heading: HeadingLevel.HEADING_2, spacingAfter: 100 }));

    if (block.type === 'paragraph') {
      children.push(paragraph(block.content));
      return children;
    }

    if (block.type === 'list') {
      children.push(...block.items.map((item) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 90 }, children: [text(item)] })));
      return children;
    }

    if (block.type === 'metrics') {
      children.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.SINGLE, color: 'CBD5E1' },
          bottom: { style: BorderStyle.SINGLE, color: 'CBD5E1' },
          left: { style: BorderStyle.SINGLE, color: 'CBD5E1' },
          right: { style: BorderStyle.SINGLE, color: 'CBD5E1' },
          insideHorizontal: { style: BorderStyle.SINGLE, color: 'E2E8F0' },
          insideVertical: { style: BorderStyle.SINGLE, color: 'E2E8F0' },
        },
        rows: block.metrics.map((metric) => new TableRow({ children: [cell(metric.label, true), cell(metric.value)] })),
      }));
      return children;
    }

    children.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.SINGLE, color: 'CBD5E1' },
        bottom: { style: BorderStyle.SINGLE, color: 'CBD5E1' },
        left: { style: BorderStyle.SINGLE, color: 'CBD5E1' },
        right: { style: BorderStyle.SINGLE, color: 'CBD5E1' },
        insideHorizontal: { style: BorderStyle.SINGLE, color: 'E2E8F0' },
        insideVertical: { style: BorderStyle.SINGLE, color: 'E2E8F0' },
      },
      rows: [
        new TableRow({ children: block.table.columns.map((column) => cell(column, true)) }),
        ...block.table.rows.map((row) => new TableRow({ children: block.table.columns.map((_, index) => cell(row[index] ?? '')) })),
      ],
    }));
    return children;
  }
}
