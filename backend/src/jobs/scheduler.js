const cron = require('node-cron');
const { fetchReports } = require('./limsFetch');

function startScheduler() {
  const enabled = process.env.SCHEDULE_LIMS === 'true';
  if (!enabled) {
    console.log('LIMS scheduler disabled (SCHEDULE_LIMS!=true)');
    return;
  }
  const expr = process.env.LIMS_CRON || '0 * * * *'; // default: hourly at minute 0
  console.log('Starting LIMS scheduler with expression', expr);
  cron.schedule(expr, async () => {
    try {
      console.log('LIMS fetch job starting');
      await fetchReports();
      console.log('LIMS fetch job completed');
    } catch (err) {
      console.error('LIMS scheduled job failed', err && err.message ? err.message : err);
    }
  });
}

module.exports = { startScheduler };
