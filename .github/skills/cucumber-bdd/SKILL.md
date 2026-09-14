---
name: cucumber-bdd
description: How Gherkin feature files and step definitions are structured and wired together in this repo — tagging, Background, Scenario Outline usage, and the step-definition/data conventions. Use this when asked to write or modify a .feature file or its step definitions.
---

# Cucumber/Gherkin conventions in this repo

Runner: Cucumber.js via `cucumber.js`. `requireModule: ['ts-node/register']` lets `.ts` step definitions run without a manual build step. `require` loads `src/support/world.ts`, `src/support/hooks.ts`, and everything under `src/step-definitions/**/*.ts`. `paths: ['features/**/*.feature']` is where scenarios are discovered. Output: `progress-bar` to the console, plus `reports/cucumber-report.json` and `reports/cucumber-report.html`.

## Reference file: `features/practice-test-login.feature`

- One `Feature:` line with a plain-language "As a / I want / So that" framing.
- A `Background:` holding the one `Given` step every scenario needs (`Given I am on the Practice Test Automation login page`) — put shared setup here rather than repeating it in every scenario.
- Every `Scenario` / `Scenario Outline` is tagged. This file uses `@smoke @critical` on one scenario and `@regression` on the other four. Match this: tag everything, don't leave a scenario untagged — `npm run test:tagged "@<tag>"` depends on it.
- `Scenario Outline` + `Examples` is used for the one data-driven case (navigating to each of 5 tabs). Reach for this when the same steps repeat with different literal values, instead of writing near-identical `Scenario` blocks.

## Step definitions: `src/step-definitions/practice-test-login.steps.ts`

One file per feature area — name new files after their feature, same pattern.

- Three step-matching styles coexist in this one file, and all three are fine to use: plain strings (`Given('I am on the Practice Test Automation login page', ...)`), Cucumber's `{string}` placeholder for parameterized literals (`'I log in with username {string} and password {string}'`), and a plain regex where a placeholder wasn't flexible enough (`/I click on the (.+) tab/`).
- Every step function signature is `async function (this: CustomWorld, ...args)`, and every step instantiates the page object(s) it needs from `this.page`. Steps generally don't touch `this.page` directly — the one exception is the tab-navigation `Then` step, which reads `this.page.url()` directly; see the `test-healing` skill for why that step is a cautionary example, not a pattern to copy.
- Test data comes from `src/data/practice-test-users.json`, checking an env var first and falling back to the JSON file: `process.env.PRACTICE_TEST_USERNAME ?? practiceTestUsers.valid.username`. Follow this env-var-first, JSON-fallback pattern for any new credential-shaped data. Inline literals in the `.feature` file itself (e.g. `"invalid-user"`, `"Password123"` in the invalid-login scenarios) are fine when the value is deliberately invalid or scenario-specific rather than a real credential.

## A known gap here, not to copy elsewhere

The tab-navigation `Then` step (`/I should be able to view the (.+) page/`) contains an assertion that can pass almost regardless of whether navigation actually worked. See the `test-healing` skill for the exact code and what a correct version should check instead — don't reuse this step's assertion shape as a template for new scenarios.