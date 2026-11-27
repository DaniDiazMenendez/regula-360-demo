import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';

function printable(text) {
  return text.replace(/[–—−]/g, '-').replace(/\u00a0/g, ' ');
}

window.createReportPdf = function createReportPdf(preview) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 16;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const bottom = doc.internal.pageSize.getHeight() - 17;
  let y = 18;

  function paragraph(text, fontSize, bold = false, before = 0, after = 3) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    const lineHeight = fontSize * 0.43;
    const lines = doc.splitTextToSize(printable(text), width);
    y += before;
    for (const line of lines) {
      if (y + lineHeight > bottom) {
        doc.addPage();
        y = 18;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    }
    y += after;
  }

  for (const element of preview.children) {
    if (element.tagName === 'H1') paragraph(element.textContent, 17, true, 0, 5);
    if (element.tagName === 'H2') paragraph(element.textContent, 12, true, 5, 2);
    if (element.tagName === 'P') paragraph(element.textContent, 10);
    if (element.tagName === 'UL') {
      for (const item of element.querySelectorAll('li')) paragraph(`- ${item.textContent}`, 10);
    }
    if (element.classList.contains('table-wrap')) {
      const table = element.querySelector('table');
      const rows = [...table.querySelectorAll('tr')].map(row => [...row.cells].map(cell => printable(cell.textContent.trim())));
      if (y + 20 > bottom) {
        doc.addPage();
        y = 18;
      }
      autoTable(doc, {
        head: [rows[0]],
        body: rows.slice(1),
        startY: y,
        margin: { left: margin, right: margin, bottom: 17 },
        styles: { font: 'helvetica', fontSize: 8, cellPadding: 2, overflow: 'linebreak' },
        headStyles: { fillColor: [34, 83, 145] },
        alternateRowStyles: { fillColor: [245, 248, 252] }
      });
      y = doc.lastAutoTable.finalY + 5;
    }
  }
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(`Regula 360 - Demo con datos ficticios | ${page} / ${pages}`, margin, doc.internal.pageSize.getHeight() - 10);
  }
  return doc.output('blob');
};
