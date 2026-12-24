const PDFDocument = require('pdfkit');
const {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} = require('docx');

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const PAGE_MARGIN_X = 52;
const PAGE_MARGIN_Y = 50;
const CONTENT_WIDTH = A4_WIDTH - PAGE_MARGIN_X * 2;
const BOTTOM_LIMIT = A4_HEIGHT - PAGE_MARGIN_Y;

const EN_DASH = '\u2013';

/** Natural numeric sort for Paper IDs (6 < 11 < 104 < 1004). */
function comparePaperIds(a, b) {
  return String(a || '').localeCompare(String(b || ''), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
}

function sortRegistrations(list, sortMode = 'paperId') {
  const copy = [...list];
  if (sortMode === 'newest') {
    return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  if (sortMode === 'oldest') {
    return copy.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }
  return copy.sort((a, b) => comparePaperIds(a.paperId, b.paperId));
}

function getSortedAuthors(reg) {
  return [...(reg.authors || [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}

function getSubmittingAuthor(reg) {
  const authors = getSortedAuthors(reg);
  return authors.find((a) => a.isSubmitting) || authors[0] || null;
}

function formatAuthorName(author) {
  return `${author.firstName || ''} ${author.lastName || ''}`.trim();
}

/** Normalize whitespace and common Unicode punctuation that Times-Roman handles cleanly. */
function cleanText(value) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u2212/g, '-')
    .replace(/[\t ]+/g, ' ')
    .trim();
}

/**
 * Draw centered author list with true raised vector superscript numbers
 * (e.g. "1First Last, 2Second Last") wrapping cleanly across multiple lines.
 */
function drawCenteredAuthorsPdf(doc, authors, startY) {
  if (!authors.length) return startY;

  const baseSize = 10.5;
  const supSize = 6.8;
  const supRise = 3.6;
  const lineHeight = 14.5;

  // Build author tokens with pre-measured widths
  const items = authors.map((a, idx) => {
    const numStr = String(idx + 1);
    const nameStr = cleanText(formatAuthorName(a));
    const sepStr = idx < authors.length - 1 ? ', ' : '';

    doc.font('Times-Roman').fontSize(supSize);
    const numW = doc.widthOfString(numStr);

    doc.font('Times-Roman').fontSize(baseSize);
    const nameW = doc.widthOfString(nameStr);
    const sepW = doc.widthOfString(sepStr);

    return { numStr, nameStr, sepStr, numW, nameW, sepW, totalW: numW + nameW + sepW };
  });

  // Pack tokens into centered lines fitting CONTENT_WIDTH
  const lines = [];
  let currentLine = [];
  let currentW = 0;

  for (const item of items) {
    const itemNoTrailSep = item.numW + item.nameW;
    if (currentLine.length > 0 && currentW + itemNoTrailSep > CONTENT_WIDTH) {
      lines.push(currentLine);
      currentLine = [item];
      currentW = item.totalW;
    } else {
      currentLine.push(item);
      currentW += item.totalW;
    }
  }
  if (currentLine.length > 0) lines.push(currentLine);

  let y = startY;
  for (let lineIdx = 0; lineIdx < lines.length; lineIdx += 1) {
    const lineItems = lines[lineIdx];
    const lineW = lineItems.reduce((sum, it, i) => {
      const isLast = i === lineItems.length - 1 && lineIdx === lines.length - 1;
      return sum + it.numW + it.nameW + (isLast ? 0 : it.sepW);
    }, 0);

    let x = PAGE_MARGIN_X + Math.max(0, (CONTENT_WIDTH - lineW) / 2);

    for (let i = 0; i < lineItems.length; i += 1) {
      const it = lineItems[i];
      const isLastOverall = i === lineItems.length - 1 && lineIdx === lines.length - 1;

      // Superscript author number
      doc.font('Times-Roman').fontSize(supSize).fillColor('#000000');
      doc.text(it.numStr, x, y - supRise, { lineBreak: false });
      x += it.numW;

      // Author name + comma
      const text = isLastOverall ? it.nameStr : it.nameStr + it.sepStr;
      doc.font('Times-Roman').fontSize(baseSize).fillColor('#000000');
      doc.text(text, x, y, { lineBreak: false });
      x += it.nameW + (isLastOverall ? 0 : it.sepW);
    }

    y += lineHeight;
  }

  return y;
}

/** Measure how many lines the centered authors block needs without drawing. */
function measureAuthorsHeightPdf(doc, authors) {
  if (!authors.length) return 0;
  const baseSize = 10.5;
  const supSize = 6.8;
  const lineHeight = 14.5;

  let lines = 1;
  let currentW = 0;

  authors.forEach((a, idx) => {
    const numStr = String(idx + 1);
    const nameStr = cleanText(formatAuthorName(a));
    const sepStr = idx < authors.length - 1 ? ', ' : '';

    doc.font('Times-Roman').fontSize(supSize);
    const numW = doc.widthOfString(numStr);
    doc.font('Times-Roman').fontSize(baseSize);
    const nameW = doc.widthOfString(nameStr);
    const sepW = doc.widthOfString(sepStr);

    if (currentW > 0 && currentW + numW + nameW > CONTENT_WIDTH) {
      lines += 1;
      currentW = numW + nameW + sepW;
    } else {
      currentW += numW + nameW + sepW;
    }
  });

  return lines * lineHeight;
}

/** Draw one INDEX table header row and return the new Y position. */
function drawIndexHeaderPdf(doc, y, colWidths) {
  const headerH = 26;
  const [wSr, wId, wTitle] = colWidths;
  const headers = [
    { label: 'Sr. No.', width: wSr, align: 'center' },
    { label: 'Paper ID', width: wId, align: 'center' },
    { label: 'Title', width: wTitle, align: 'center' },
  ];

  let x = PAGE_MARGIN_X;
  doc.lineWidth(0.6).strokeColor('#555555');

  for (const col of headers) {
    doc.rect(x, y, col.width, headerH).fillAndStroke('#d9d9d9', '#555555');
    doc.fillColor('#000000').font('Times-Bold').fontSize(10.5);
    doc.text(col.label, x + 5, y + 8, {
      width: col.width - 10,
      align: col.align,
      lineBreak: false,
    });
    x += col.width;
  }

  return y + headerH;
}

/**
 * Stream the PiCET 2027 Abstract Book PDF directly to an Express response.
 * Layout matches the uploaded INDEX + Paper Entries reference document.
 */
function streamAbstractBookPdf(registrations, res) {
  const doc = new PDFDocument({
    size: 'A4',
    margins: {
      top: PAGE_MARGIN_Y,
      bottom: PAGE_MARGIN_Y,
      left: PAGE_MARGIN_X,
      right: PAGE_MARGIN_X,
    },
    bufferPages: false,
    info: {
      Title: 'PiCET 2027 - Conference Abstract Book',
      Author: 'PiCET 2027 Admin Panel',
      Subject: 'Indexed Paper Abstracts',
    },
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="PiCET-2027-Abstract-Book.pdf"');
  doc.pipe(res);

  // ==================== PART 1: INDEX ====================
  const colWidths = [46, 66, CONTENT_WIDTH - 112]; // Sr. No. | Paper ID | Title
  const [wSr, wId, wTitle] = colWidths;
  const padX = 6;
  const padY = 5;

  doc.font('Times-Bold').fontSize(18).fillColor('#000000');
  doc.text('INDEX', PAGE_MARGIN_X, PAGE_MARGIN_Y, {
    width: CONTENT_WIDTH,
    align: 'center',
  });

  let y = PAGE_MARGIN_Y + 32;
  y = drawIndexHeaderPdf(doc, y, colWidths);

  if (registrations.length === 0) {
    const emptyH = 34;
    doc.rect(PAGE_MARGIN_X, y, CONTENT_WIDTH, emptyH).stroke('#555555');
    doc.font('Times-Italic').fontSize(10.5).fillColor('#444444');
    doc.text('No registrations found for the selected filter.', PAGE_MARGIN_X + 10, y + 11, {
      width: CONTENT_WIDTH - 20,
      align: 'center',
    });
    doc.end();
    return;
  }

  registrations.forEach((reg, idx) => {
    const srNo = String(idx + 1);
    const paperId = cleanText(reg.paperId);
    const title = cleanText(reg.paperTitle);

    doc.font('Times-Roman').fontSize(10);
    const titleH = doc.heightOfString(title, { width: wTitle - padX * 2, lineGap: 1.5 });
    const srH = doc.heightOfString(srNo, { width: wSr - padX * 2 });
    const idH = doc.heightOfString(paperId, { width: wId - padX * 2 });
    const rowH = Math.max(titleH, srH, idH) + padY * 2;

    if (y + rowH > BOTTOM_LIMIT) {
      doc.addPage();
      y = drawIndexHeaderPdf(doc, PAGE_MARGIN_Y, colWidths);
    }

    doc.lineWidth(0.55).strokeColor('#666666');

    // Cell boxes
    doc.rect(PAGE_MARGIN_X, y, wSr, rowH).stroke();
    doc.rect(PAGE_MARGIN_X + wSr, y, wId, rowH).stroke();
    doc.rect(PAGE_MARGIN_X + wSr + wId, y, wTitle, rowH).stroke();

    doc.fillColor('#000000').font('Times-Roman').fontSize(10);

    // Vertically center Sr. No. and Paper ID
    doc.text(srNo, PAGE_MARGIN_X + padX, y + (rowH - srH) / 2, {
      width: wSr - padX * 2,
      align: 'center',
    });
    doc.text(paperId, PAGE_MARGIN_X + wSr + padX, y + (rowH - idH) / 2, {
      width: wId - padX * 2,
      align: 'center',
    });

    // Vertically center Title (left-aligned)
    doc.text(title, PAGE_MARGIN_X + wSr + wId + padX, y + (rowH - titleH) / 2, {
      width: wTitle - padX * 2,
      align: 'left',
      lineGap: 1.5,
    });

    y += rowH;
  });

  // ==================== PART 2: PAPER ABSTRACTS ====================
  doc.addPage();
  y = PAGE_MARGIN_Y;

  registrations.forEach((reg, idx) => {
    const authors = getSortedAuthors(reg);
    const submitting = getSubmittingAuthor(reg);
    const paperId = cleanText(reg.paperId);
    const title = cleanText(reg.paperTitle);
    const email = cleanText(submitting ? submitting.email : '');
    const abstractText = cleanText(reg.abstract);

    // Estimate header block height so we don't orphan Paper ID / Title without its abstract start
    const idLineH = 17;
    doc.font('Times-Bold').fontSize(15.5);
    const titleH = doc.heightOfString(title, { width: CONTENT_WIDTH - 24, lineGap: 2 });
    const authorsH = authors.length ? measureAuthorsHeightPdf(doc, authors) + 8 : 0;
    const mailH = email ? 20 : 0;
    const minAbstractBlock = 18 + 46; // "Abstract:" + ~3 lines of body
    const headerBlockH = idLineH + 6 + titleH + 10 + authorsH + mailH + 6;

    if (idx > 0 && y + headerBlockH + minAbstractBlock > BOTTOM_LIMIT) {
      doc.addPage();
      y = PAGE_MARGIN_Y;
    }

    // 1. Paper ID – <id>
    doc.fillColor('#000000').font('Times-Roman').fontSize(10.5);
    doc.text(`Paper ID ${EN_DASH} ${paperId}`, PAGE_MARGIN_X, y, {
      width: CONTENT_WIDTH,
      align: 'center',
    });
    y = doc.y + 6;

    // 2. Centered Bold Title
    doc.fillColor('#000000').font('Times-Bold').fontSize(15.5);
    doc.text(title, PAGE_MARGIN_X + 12, y, {
      width: CONTENT_WIDTH - 24,
      align: 'center',
      lineGap: 2,
    });
    y = doc.y + 10;

    // 3. Centered Authors with superscript position numbers
    if (authors.length > 0) {
      y = drawCenteredAuthorsPdf(doc, authors, y);
      y += 8;
    }

    // 4. Centered Corresponding Mail: <italic email>
    if (email) {
      const label = 'Corresponding Mail: ';
      doc.font('Times-Roman').fontSize(10.5);
      const labelW = doc.widthOfString(label);
      doc.font('Times-Italic').fontSize(10.5);
      const emailW = doc.widthOfString(email);
      const startX = PAGE_MARGIN_X + Math.max(0, (CONTENT_WIDTH - (labelW + emailW)) / 2);

      doc.font('Times-Roman').fontSize(10.5).fillColor('#000000');
      doc.text(label, startX, y, { lineBreak: false });
      doc.font('Times-Italic').fontSize(10.5).fillColor('#000000');
      doc.text(email, startX + labelW, y, { lineBreak: false });
      y += 20;
    }

    // 5. Left-aligned Bold "Abstract:"
    doc.fillColor('#000000').font('Times-Bold').fontSize(10.5);
    doc.text('Abstract:', PAGE_MARGIN_X, y, { width: CONTENT_WIDTH, align: 'left' });
    y = doc.y + 3;

    // 6. Justified abstract body (PDFKit automatically wraps across pages when needed)
    doc.fillColor('#000000').font('Times-Roman').fontSize(10.5);
    doc.text(abstractText, PAGE_MARGIN_X, y, {
      width: CONTENT_WIDTH,
      align: 'justify',
      lineGap: 2.2,
    });

    y = doc.y + 22;
  });

  doc.end();
}

/** Build an editable Word (.docx) file matching the exact same INDEX + Abstract format. */
async function buildAbstractBookDocx(registrations) {
  const thinBorder = { style: BorderStyle.SINGLE, size: 4, color: '555555' };
  const cellBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };

  // Index table rows
  const indexRows = [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 10, type: WidthType.PERCENTAGE },
          shading: { fill: 'D9D9D9', type: ShadingType.CLEAR, color: 'auto' },
          verticalAlign: VerticalAlign.CENTER,
          borders: cellBorders,
          margins: { top: 80, bottom: 80, left: 80, right: 80 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Sr. No.', bold: true, font: 'Times New Roman', size: 21 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 14, type: WidthType.PERCENTAGE },
          shading: { fill: 'D9D9D9', type: ShadingType.CLEAR, color: 'auto' },
          verticalAlign: VerticalAlign.CENTER,
          borders: cellBorders,
          margins: { top: 80, bottom: 80, left: 80, right: 80 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Paper ID', bold: true, font: 'Times New Roman', size: 21 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 76, type: WidthType.PERCENTAGE },
          shading: { fill: 'D9D9D9', type: ShadingType.CLEAR, color: 'auto' },
          verticalAlign: VerticalAlign.CENTER,
          borders: cellBorders,
          margins: { top: 80, bottom: 80, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Title', bold: true, font: 'Times New Roman', size: 21 })],
            }),
          ],
        }),
      ],
    }),
  ];

  if (registrations.length === 0) {
    indexRows.push(
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 3,
            borders: cellBorders,
            margins: { top: 120, bottom: 120, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'No registrations found for the selected filter.',
                    italics: true,
                    font: 'Times New Roman',
                    size: 20,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  } else {
    registrations.forEach((reg, idx) => {
      indexRows.push(
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 10, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.CENTER,
              borders: cellBorders,
              margins: { top: 70, bottom: 70, left: 80, right: 80 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: String(idx + 1), font: 'Times New Roman', size: 20 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 14, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.CENTER,
              borders: cellBorders,
              margins: { top: 70, bottom: 70, left: 80, right: 80 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: cleanText(reg.paperId), font: 'Times New Roman', size: 20 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 76, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.CENTER,
              borders: cellBorders,
              margins: { top: 70, bottom: 70, left: 100, right: 100 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  children: [new TextRun({ text: cleanText(reg.paperTitle), font: 'Times New Roman', size: 20 })],
                }),
              ],
            }),
          ],
        })
      );
    });
  }

  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [new TextRun({ text: 'INDEX', bold: true, font: 'Times New Roman', size: 36 })],
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: indexRows,
    }),
  ];

  // Paper entries section on a new page
  if (registrations.length > 0) {
    children.push(new Paragraph({ children: [new PageBreak()] }));

    registrations.forEach((reg, idx) => {
      const authors = getSortedAuthors(reg);
      const submitting = getSubmittingAuthor(reg);
      const email = cleanText(submitting ? submitting.email : '');

      // 1. Paper ID – <id>
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          keepNext: true,
          spacing: { before: idx === 0 ? 0 : 320, after: 120 },
          children: [
            new TextRun({
              text: `Paper ID ${EN_DASH} ${cleanText(reg.paperId)}`,
              font: 'Times New Roman',
              size: 21,
            }),
          ],
        })
      );

      // 2. Centered bold title
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          keepNext: true,
          spacing: { after: 160 },
          children: [
            new TextRun({
              text: cleanText(reg.paperTitle),
              bold: true,
              font: 'Times New Roman',
              size: 31,
            }),
          ],
        })
      );

      // 3. Centered authors with native Word superscripts
      if (authors.length > 0) {
        const authorRuns = [];
        authors.forEach((a, i) => {
          authorRuns.push(
            new TextRun({ text: String(i + 1), superScript: true, font: 'Times New Roman', size: 20 })
          );
          authorRuns.push(
            new TextRun({
              text: cleanText(formatAuthorName(a)) + (i < authors.length - 1 ? ', ' : ''),
              font: 'Times New Roman',
              size: 21,
            })
          );
        });
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            keepNext: true,
            spacing: { after: 140 },
            children: authorRuns,
          })
        );
      }

      // 4. Centered Corresponding Mail
      if (email) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            keepNext: true,
            spacing: { after: 160 },
            children: [
              new TextRun({ text: 'Corresponding Mail: ', font: 'Times New Roman', size: 21 }),
              new TextRun({ text: email, italics: true, font: 'Times New Roman', size: 21 }),
            ],
          })
        );
      }

      // 5. Left-aligned bold Abstract:
      children.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          keepNext: true,
          spacing: { after: 60 },
          children: [new TextRun({ text: 'Abstract:', bold: true, font: 'Times New Roman', size: 21 })],
        })
      );

      // 6. Justified abstract body
      children.push(
        new Paragraph({
          alignment: AlignmentType.BOTH,
          spacing: { after: 280, line: 276 },
          children: [
            new TextRun({ text: cleanText(reg.abstract), font: 'Times New Roman', size: 21 }),
          ],
        })
      );
    });
  }

  const wordDoc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Times New Roman', size: 21 },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 in twips
            margin: { top: 1000, bottom: 1000, left: 1040, right: 1040 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(wordDoc);
}

/** Escape a CSV cell value and neutralize Excel formula prefixes. */
function csvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

function buildRegistrationsCsv(registrations) {
  const headers = [
    'Sr. No.',
    'Paper ID',
    'Title',
    'Track',
    'Category',
    'Submitting Author',
    'Corresponding Mail',
    'ORCID',
    'All Authors',
    'Transaction ID',
    'ID Drive Link',
    'Uploaded Files',
    'Submitted At',
    'Abstract',
  ];

  const rows = [headers.map(csvCell).join(',')];

  registrations.forEach((reg, idx) => {
    const authors = getSortedAuthors(reg);
    const submitting = getSubmittingAuthor(reg);
    const allAuthors = authors
      .map((a, i) => `${i + 1}. ${formatAuthorName(a)} (${a.email}${a.orcid ? `, ${a.orcid}` : ''})`)
      .join(' | ');
    const fileList = (reg.files || []).map((f) => `${f.fileType}: ${f.originalName}`).join(' | ');

    rows.push(
      [
        idx + 1,
        reg.paperId,
        reg.paperTitle,
        reg.track,
        reg.category,
        submitting ? formatAuthorName(submitting) : '',
        submitting ? submitting.email : '',
        submitting ? submitting.orcid || '' : '',
        allAuthors,
        reg.transactionId,
        reg.idDriveLink || '',
        fileList,
        reg.createdAt ? new Date(reg.createdAt).toISOString() : '',
        reg.abstract,
      ]
        .map(csvCell)
        .join(',')
    );
  });

  return `\uFEFF${rows.join('\r\n')}`;
}

module.exports = {
  sortRegistrations,
  streamAbstractBookPdf,
  buildAbstractBookDocx,
  buildRegistrationsCsv,
};
