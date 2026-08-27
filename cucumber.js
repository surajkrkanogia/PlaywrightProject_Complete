/**
 * Cucumber.js configuration.
 * requireModule loads ts-node so .ts step definitions run without a manual build step.
 * require points at compiled-on-the-fly TS files for step definitions, hooks, and world.
 */
const common = {
  timeout: 30 * 1000,
  requireModule: ['ts-node/register'],
  require: [
    'src/support/world.ts',
    'src/support/hooks.ts',
    'src/step-definitions/**/*.ts',
  ],
  format: [
    'progress-bar',
    'json:reports/cucumber-report.json',
    'html:reports/cucumber-report.html',
  ],
  paths: ['features/**/*.feature'],
};

module.exports = {
  default: common,
};
