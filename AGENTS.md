# Project rules for AI agents

This is the canonical rulebook for this repository. GitHub Copilot Chat, Copilot coding agent, and the four custom agents in `.github/agents/` (Planner, Generator, Healer, Reviewer) all read this file. Don't duplicate its contents elsewhere — `.github/copilot-instructions.md` is kept only as a one-line pointer to here, for the Copilot surfaces (e.g. Copilot code review) that don't yet look at `AGENTS.md`. If you're adding a rule, add it here, not there.

This repository is a Playwright + TypeScript automation project that uses Cucumber.js as the BDD runner. The current implementation is not a Playwright Test project; it relies on Cucumber hooks and a custom World object to manage the browser lifecycle.

## Stack

- Playwright with TypeScript
- Node 18+ (CI runs Node 24)
- Test runner: Cucumber.js (`@cucumber/cucumber`)
- Browser automation: `@playwright/test`, Chromium only (`chromium.launch()` is hardcoded in `src/fixtures/base.ts`)
- Reporting: Cucumber HTML/JSON output plus `multiple-cucumber-html-reporter`

## Folder structure

- `AGENTS.md` — this file, the canonical rulebook
- `.github/agents/` — custom agent definitions that build on this file
- `.github/skills/` — Agent Skills (`<name>/SKILL.md`); narrower, on-demand how-to guides that assume these rules rather than restate them
- `.github/copilot-instructions.md` — one-line pointer to this file, not a second rulebook
- `src/pages/` — Page Object classes that receive a Playwright `Page` instance
- `src/fixtures/base.ts` — shared browser/context/page fixture lifecycle helper used by Cucumber hooks; also the only consumer of `baseURL` from `playwright.config.ts`
- `src/data/` — test data (e.g. credentials), overridable via env vars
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
- `playwright.config.ts`'s `projects` array and `testDir` are Playwright Test concepts and are NOT consulted by this Cucumber-driven run — only its `baseURL` export is used. Don't treat the presence of a `projects` array as evidence of multi-browser coverage.

## Coding conventions

- Keep Cucumber as the runner; do not convert the suite to Playwright Test.
- Import Playwright primitives from `@playwright/test` only where needed.
- Store browser lifecycle state on `CustomWorld` via the fixture (`world.attachFixture(...)`).
- Page Object constructors should accept `page: Page` and keep locators in the class.
- Do not add `expect()` calls inside page objects; assertions belong in step definitions.
- Use web-first assertions and avoid `page.waitForTimeout()`.
- Every assertion must be able to independently fail. Do not write a boolean expression where one branch is unconditionally (or near-unconditionally) true just to get a scenario to pass — this repo already has one live example to avoid repeating: the tab-navigation check in `practice-test-login.steps.ts` resolves to `hasTabInUrl || (isNotLoginPage && currentUrl.length > 0)`, and the right-hand side is true for almost any URL.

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
- Do not weaken assertions, write an assertion that can't fail, or rely on fixed waits instead of Playwright auto-waiting.
- Do not commit credentials or local state files.
- Do not add test-only lifecycle behavior outside the shared fixture/hook path.
- Do not add rules here-and-also in `.github/copilot-instructions.md`. One rulebook.
- Do not restate this file's rules inside a `.github/skills/*/SKILL.md` file. Skills should assume these rules and add task-specific detail beyond them — a skill that duplicates a rule here will drift from it the first time only one copy gets updated.