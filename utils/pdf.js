const PDFDocument = require('pdfkit');
const fs = require('fs');

function generateSimpleReport(text, outPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const stream = fs.createWriteStream(outPath);
    doc.pipe(stream);
    doc.text(text || 'Report');
    doc.end();
    stream.on('finish', () => resolve(outPath));
    stream.on('error', reject);
  });
}

module.exports = { generateSimpleReport };
