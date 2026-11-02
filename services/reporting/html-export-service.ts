import type { GeneratedReportSnapshot, ReportBlock } from './report-document';

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

export class HTMLExportService {
  static render(snapshot: GeneratedReportSnapshot) {
    const generated = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(snapshot.meta.generatedAt));
    const sections = snapshot.sections.map((section) => `
      <section class="section" id="${escapeHtml(section.id)}">
        <div class="section-kicker">${escapeHtml(section.kicker ?? snapshot.meta.reportLabel)}</div>
        <h2>${escapeHtml(section.title)}</h2>
        ${section.summary ? `<p class="summary">${escapeHtml(section.summary)}</p>` : ''}
        ${section.blocks.map((block) => this.renderBlock(block)).join('')}
      </section>
    `).join('');

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(snapshot.meta.title)}</title>
  <style>
    :root { color-scheme: light; --ink: #0f172a; --muted: #64748b; --line: #dbe3ef; --brand: #2563eb; --brand-soft: #eff6ff; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #f8fafc; color: var(--ink); font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.55; }
    .page { max-width: 980px; margin: 0 auto; background: #ffffff; min-height: 100vh; box-shadow: 0 24px 80px rgba(15, 23, 42, 0.12); }
    .cover { background: linear-gradient(135deg, #0f172a 0%, #172554 100%); color: #ffffff; padding: 64px; }
    .logo { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 14px; background: #38bdf8; color: #082f49; font-weight: 800; margin-bottom: 42px; }
    .eyebrow { color: #7dd3fc; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
    h1 { max-width: 780px; margin: 14px 0 18px; font-size: 48px; line-height: 1.05; letter-spacing: 0; }
    .cover p { max-width: 720px; color: #cbd5e1; font-size: 17px; }
    .meta { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 42px; padding-top: 22px; border-top: 1px solid rgba(203, 213, 225, .28); }
    .meta span, .metric span { display: block; color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
    .meta strong { display: block; margin-top: 5px; color: #f8fafc; font-size: 14px; }
    .content { padding: 42px 64px 72px; }
    .section { break-inside: avoid; padding: 30px 0; border-bottom: 1px solid var(--line); }
    .section-kicker { color: var(--brand); font-size: 11px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
    h2 { margin: 6px 0 12px; font-size: 28px; line-height: 1.15; letter-spacing: 0; }
    h3 { margin: 22px 0 10px; font-size: 15px; }
    .summary { margin: 0 0 20px; padding: 14px 16px; border-left: 4px solid var(--brand); background: var(--brand-soft); color: #1e3a8a; }
    .metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 12px 0; }
    .metric { padding: 14px; border: 1px solid var(--line); border-radius: 8px; background: #f8fafc; }
    .metric strong { display: block; margin-top: 6px; font-size: 16px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0 18px; font-size: 13px; }
    th { background: #dbeafe; color: #172554; text-align: left; }
    th, td { vertical-align: top; border: 1px solid var(--line); padding: 10px; white-space: pre-line; }
    ul { padding-left: 20px; }
    li { margin-bottom: 6px; }
    .block { margin-bottom: 18px; }
    @media print { body { background: #fff; } .page { box-shadow: none; } .section { page-break-inside: avoid; } }
    @media (max-width: 760px) { .cover, .content { padding: 28px; } h1 { font-size: 34px; } .meta, .metrics { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <main class="page">
    <header class="cover">
      <div class="logo">SP</div>
      <div class="eyebrow">StartupPilot AI</div>
      <h1>${escapeHtml(snapshot.meta.title)}</h1>
      <p>${escapeHtml(snapshot.meta.description)}</p>
      <div class="meta">
        <div><span>Project</span><strong>${escapeHtml(snapshot.meta.projectName)}</strong></div>
        <div><span>Report</span><strong>${escapeHtml(snapshot.meta.reportLabel)}</strong></div>
        <div><span>Industry</span><strong>${escapeHtml(snapshot.meta.industry)}</strong></div>
        <div><span>Generated</span><strong>${escapeHtml(generated)}</strong></div>
      </div>
    </header>
    <div class="content">${sections}</div>
  </main>
</body>
</html>`;
  }

  private static renderBlock(block: ReportBlock) {
    const title = block.title ? `<h3>${escapeHtml(block.title)}</h3>` : '';

    if (block.type === 'paragraph') return `<div class="block">${title}<p>${escapeHtml(block.content)}</p></div>`;
    if (block.type === 'list') return `<div class="block">${title}<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>`;
    if (block.type === 'metrics') {
      return `<div class="block">${title}<div class="metrics">${block.metrics.map((metric) => `<div class="metric"><span>${escapeHtml(metric.label)}</span><strong>${escapeHtml(metric.value)}</strong></div>`).join('')}</div></div>`;
    }

    return `<div class="block">${title}<table><thead><tr>${block.table.columns.map((column) => `<th>${escapeHtml(column)}</th>`).join('')}</tr></thead><tbody>${block.table.rows.map((row) => `<tr>${block.table.columns.map((_, index) => `<td>${escapeHtml(row[index] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
}
