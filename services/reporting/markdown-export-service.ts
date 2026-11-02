import type { GeneratedReportSnapshot, ReportBlock, ReportTable } from './report-document';

const escapeCell = (value: string) => value.replace(/\|/g, '\\|').replace(/\n/g, '<br>');

export class MarkdownExportService {
  static render(snapshot: GeneratedReportSnapshot) {
    const generated = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(snapshot.meta.generatedAt));
    const sections = snapshot.sections.map((section) => {
      const blocks = section.blocks.map((block) => this.renderBlock(block)).join('\n\n');
      return `## ${section.title}\n\n${section.summary ? `${section.summary}\n\n` : ''}${blocks}`;
    }).join('\n\n');

    return `# ${snapshot.meta.title}\n\n${snapshot.meta.description}\n\n**Project:** ${snapshot.meta.projectName}  \n**Report type:** ${snapshot.meta.reportLabel}  \n**Generated:** ${generated}\n\n${sections}\n`;
  }

  private static renderBlock(block: ReportBlock) {
    const title = block.title ? `### ${block.title}\n\n` : '';

    if (block.type === 'paragraph') return `${title}${block.content}`;
    if (block.type === 'list') return `${title}${block.items.map((item) => `- ${item}`).join('\n')}`;
    if (block.type === 'metrics') return `${title}${block.metrics.map((metric) => `- **${metric.label}:** ${metric.value}`).join('\n')}`;
    return `${title}${this.renderTable(block.table)}`;
  }

  private static renderTable(table: ReportTable) {
    const header = `| ${table.columns.map(escapeCell).join(' |')} |`;
    const divider = `| ${table.columns.map(() => '---').join(' |')} |`;
    const rows = table.rows.map((row) => `| ${table.columns.map((_, index) => escapeCell(row[index] ?? '')).join(' |')} |`);
    return [header, divider, ...rows].join('\n');
  }
}
