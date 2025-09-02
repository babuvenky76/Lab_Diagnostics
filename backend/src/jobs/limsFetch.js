const axios = require('axios');
const fs = require('fs');
const path = require('path');
const Report = require('../models/report');

async function fetchReports() {
  // Example: call an external LIMS endpoint that returns a list of report URLs for new reports
  const limsUrl = process.env.LIMS_API_URL;
  if (!limsUrl) return console.warn('LIMS_API_URL not configured');
  try {
    const res = await axios.get(limsUrl);
    const items = res.data || [];
    const reportsDir = path.join(__dirname, '..', 'reports');
    if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });
    for (const it of items) {
      // expected { bookingId, patientId, fileUrl }
      const r = await axios.get(it.fileUrl, { responseType: 'arraybuffer' });
      const filename = `${it.bookingId || Date.now()}_${path.basename(it.fileUrl).split('?')[0]}`;
      const outPath = path.join(reportsDir, filename);
      fs.writeFileSync(outPath, Buffer.from(r.data));
      const doc = new Report({ bookingId: it.bookingId, patientId: it.patientId, fileUrl: '', filePath: outPath });
      await doc.save();
      console.log('Saved report', outPath);
    }
  } catch (err) {
    console.error('LIMS fetch failed', err.message || err);
  }
}

module.exports = { fetchReports };
