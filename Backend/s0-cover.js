// sections/s0-cover.js — Cover Page
const { Paragraph, TextRun, BorderStyle, AlignmentType } = require('docx');
const { C } = require('../shared/tokens');
const { sp, tbl, br } = require('../shared/builders');

function cover() {
  return [
    ...sp(3),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new TextRun({ text: 'SKILLabUs', bold: true, size: 80, color: C.primary, font: 'Arial' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [new TextRun({ text: 'AI-Powered Learning Platform', size: 36, color: C.accent, font: 'Arial' })],
    }),
    new Paragraph({
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: C.accent, space: 1 } },
      children: [new TextRun('')],
      spacing: { after: 200 },
    }),
    ...sp(1),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [new TextRun({ text: 'BACKEND ARCHITECTURE & IMPLEMENTATION DOCUMENT', bold: true, size: 40, color: C.primary, font: 'Arial' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: 'Phase 6 — ASP.NET Core Clean Architecture', size: 26, color: C.sub, font: 'Arial' })],
    }),
    ...sp(2),
    tbl([2800, 6560], [
      ['Field', 'Value'],
      ['Document Title', 'SKILLabUs Backend Architecture & Implementation'],
      ['Version', '1.0.0'],
      ['Framework', 'ASP.NET Core Web API (.NET 9)'],
      ['Architecture', 'Clean Architecture + CQRS + Repository + UoW'],
      ['Database', 'PostgreSQL 16 + Entity Framework Core 9'],
      ['Authentication', 'JWT Bearer + Refresh Tokens'],
      ['Phase', 'Phase 6 — Backend Design & Implementation'],
      ['Status', 'Production-Ready'],
    ]),
    br(),
  ];
}

module.exports = { cover };
