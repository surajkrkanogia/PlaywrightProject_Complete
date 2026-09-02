# Project rules for AI agents

This repository is a Playwright + TypeScript automation project that uses Cucumber.js as the BDD runner. The current implementation is not a Playwright Test project; it relies on Cucumber hooks and a custom World object to manage the browser lifecycle.

## Stack

- Playwright with TypeScript
- Node 20+
- Test runner: Cucumber.js (`@cucumber/cucumber`)
- Browser automation: `@playwright/test`
- Reporting: Cucumber HTML/JSON output plus Playwright HTML report config

## Folder structure

- `src/pages/` — Page Object classes that receive a Playwright `Page` instance
- `src/fixtures/base.ts` — shared browser/context/page fixture lifecycle helper used by Cucumber hooks
- `src/support/` — Cucumber hooks and custom `World` setup
- `src/step-definitions/` — Cucumber step definitions
- `features/` — Feature files and Gherkin scenarios
- `reports/` — generated Cucumber and Playwright reports

## Architecture

- Cucumber owns the scenario execution model and step registration.
- Each scenario gets a fresh `CustomWorld` instance.
- Before each scenario, a `BrowserFixture` creates a dedicated `Browser`, `BrowserContext`, and `Page`.
- Page Objects are instantiated with the scenario `page` from the world, not by launching their own browser.
- After each scenario, the fixture closes the page/context/browser and any recorded video remains on disk under `test-results/videos` when enabled.

## Coding conventions

- Keep Cucumber as the runner; do not convert the suite to Playwright Test.
- Import Playwright primitives from `@playwright/test` only where needed.
- Store browser lifecycle state on `CustomWorld` via the fixture (`world.attachFixture(...)`).
- Page Object constructors should accept `page: Page` and keep locators in the class.
- Do not add `expect()` calls inside page objects; assertions belong in step definitions.
- Use web-first assertions and avoid `page.waitForTimeout()`.

## Locator strategy

- Prefer `getByRole` and `getByLabel` for user-facing controls.
- Use `getByText` only for static UI text when it is genuinely unique.
- Avoid CSS/XPath unless there is a clear, justified reason.

## When adding or changing automation

- Reuse the existing Cucumber path and page objects.
- Keep feature files under `features/` and step definitions in `src/step-definitions/`.
- Do not mutate Playwright config or add dependencies without a clear need.
- Preserve scenario isolation and cleanup in hooks.

## Forbidden

- Do not replace Cucumber with Playwright Test in this repository.
- Do not create duplicate browser/page initialization in step definitions or page objects.
- Do not weaken assertions or rely on fixed waits instead of Playwright auto-waiting.
- Do not commit credentials or local state files.
- Do not add test-only lifecycle behavior outside the shared fixture/hook path.