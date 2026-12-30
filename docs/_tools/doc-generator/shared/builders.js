const {
  Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageBreak, LevelFormat,
} = require('docx');
const { C } = require('./tokens');

// ─── Spacers & Breaks ─────────────────────────────────────────────────────────
const br  = () => new Paragraph({ children: [new PageBreak()] });
const sp  = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [new TextRun('')] }));

// ─── Border helpers ───────────────────────────────────────────────────────────
const bdr    = (c = C.border) => ({ style: BorderStyle.SINGLE, size: 1, color: c });
const allBdr = (c = C.border) => ({ top: bdr(c), bottom: bdr(c), left: bdr(c), right: bdr(c) });

// ─── Headings ─────────────────────────────────────────────────────────────────
const h1 = t => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  children: [new TextRun({ text: t, color: C.primary, bold: true, size: 36, font: 'Arial' })],
  spacing: { before: 320, after: 160 },
});
const h2 = t => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  children: [new TextRun({ text: t, color: C.accent, bold: true, size: 28, font: 'Arial' })],
  spacing: { before: 240, after: 120 },
});
const h3 = t => new Paragraph({
  heading: HeadingLevel.HEADING_3,
  children: [new TextRun({ text: t, color: C.primary, bold: true, size: 24, font: 'Arial' })],
  spacing: { before: 180, after: 80 },
});
const h4 = t => new Paragraph({
  heading: HeadingLevel.HEADING_4,
  children: [new TextRun({ text: t, color: C.teal, bold: true, size: 22, font: 'Arial' })],
  spacing: { before: 140, after: 60 },
});

// ─── Body text ────────────────────────────────────────────────────────────────
const body = t => new Paragraph({
  children: [new TextRun({ text: t, color: C.text, size: 22, font: 'Arial' })],
  spacing: { before: 60, after: 60 },
});

// ─── Bullet ───────────────────────────────────────────────────────────────────
const bul = (t, ref = 'b1') => new Paragraph({
  numbering: { reference: ref, level: 0 },
  children: [new TextRun({ text: t, size: 22, font: 'Arial', color: C.text })],
  spacing: { before: 40, after: 40 },
});

// ─── Code block ───────────────────────────────────────────────────────────────
const codeBlock = lines => {
  const text = Array.isArray(lines) ? lines.join('\n') : lines;
  return new Paragraph({
    children: [new TextRun({ text, font: 'Courier New', size: 17, color: C.code })],
    shading: { fill: C.codeBg, type: ShadingType.CLEAR },
    spacing: { before: 80, after: 80 },
    indent: { left: 360, right: 360 },
  });
};

// ─── Table helpers ────────────────────────────────────────────────────────────
const cell = (t, opts = {}) => new TableCell({
  borders: allBdr(opts.bc || C.border),
  width: { size: opts.w || 2340, type: WidthType.DXA },
  shading: opts.fill ? { fill: opts.fill, type: ShadingType.CLEAR } : undefined,
  verticalAlign: VerticalAlign.CENTER,
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
  children: [new Paragraph({
    alignment: opts.align || AlignmentType.LEFT,
    children: [new TextRun({
      text: t,
      bold: !!opts.bold,
      color: opts.color || C.text,
      size: opts.size || 20,
      font: opts.mono ? 'Courier New' : 'Arial',
    })],
  })],
});

const hCell = (t, w) => cell(t, { w, fill: C.primary, bold: true, color: C.white, size: 20 });

const tbl = (cols, rows) => new Table({
  width: { size: 9360, type: WidthType.DXA },
  columnWidths: cols,
  rows: [
    new TableRow({ children: cols.map((w, i) => hCell(rows[0][i], w)) }),
    ...rows.slice(1).map((r, ri) => new TableRow({
      children: r.map((v, ci) => cell(String(v), {
        w: cols[ci],
        fill: ri % 2 === 0 ? C.lighter : C.white,
        size: 19,
        mono: rows[0][ci] === 'Method' || rows[0][ci] === 'Route' || rows[0][ci] === 'Type',
      })),
    })),
  ],
});

module.exports = { br, sp, bdr, allBdr, h1, h2, h3, h4, body, bul, codeBlock, cell, hCell, tbl };
