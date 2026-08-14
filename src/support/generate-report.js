/**
 * Converts reports/cucumber-report.json into a polished, browsable HTML
 * dashboard (pass/fail charts, per-scenario steps, embedded screenshots).
 * Run after tests: npm run report  (or npm run test:report to do both).
 */
const report = require('multiple-cucumber-html-reporter');
const os = require('os');

report.generate({
  jsonDir: 'reports',
  reportPath: 'reports/html-dashboard',
  metadata: {
    browser: {
      name: 'chromium',
      version: 'latest',
    },
    device: os.hostname(),
    platform: {
      name: os.platform(),
      version: os.release(),
    },
  },
  customData: {
    title: 'Run Info',
    data: [
      { label: 'Project', value: 'pw-cucumber-e2e' },
      { label: 'Execution Start Time', value: new Date().toLocaleString() },
    ],
  },
});

console.log('HTML dashboard generated at reports/html-dashboard/index.html');
