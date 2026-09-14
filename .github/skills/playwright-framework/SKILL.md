---
name: playwright-framework
description: How this repo wires Playwright to Cucumber — the BrowserFixture, CustomWorld, hooks lifecycle, and what playwright.config.ts actually controls versus what it doesn't. Use this when asked about browser setup, fixtures, hooks, headless mode, screenshots, video capture, or why playwright.config.ts's projects/testDir don't seem to affect a run.
---

# Playwright framework wiring in this repo

This repo's test runner is Cucumber.js, not Playwright Test's own runner. `cucumber.js` only requires `src/support/world.ts`, `src/support/hooks.ts`, and `src/step-definitions/**/*.ts` — it never loads `playwright.config.ts` as a config object.

## What `playwright.config.ts` actually does here

It exports one named constant that this suite consumes: `baseURL` (currently `'https://practicetestautomation.com'`), imported directly by `src/fixtures/base.ts` (`import { baseURL } from '../../playwright.config'`).

Everything else in that file — `testDir: './tests'` (this directory does not exist in the repo), the `projects` array (`chromium`/`firefox`/`webkit`, each with `headless: false`), `retries`, `workers`, `reporter`, and the top-level `use.headless: false` — is Playwright Test configuration that is never read by this Cucumber-driven suite. Don't infer multi-browser coverage, retry behavior, or headed-by-default behavior from this file; only `baseURL` reflects what actually happens.

## Actual browser lifecycle

- **`src/fixtures/base.ts`** — `BrowserFixture.create(options)` launches Chromium only (`chromium.launch({ headless: options.headless ?? true })`). It opens a context with `baseURL` and, unless the caller passes `recordVideo: false`, `recordVideo: { dir: 'test-results/videos', size: viewport }`, then opens one page. `teardown()` closes page → context → browser, catching and ignoring each close error individually so one failure doesn't block the others.
- **`src/support/world.ts`** — `CustomWorld extends World` holds `fixture`/`browser`/`context`/`page` once `attachFixture()` is called. Cucumber constructs a fresh `CustomWorld` per scenario automatically — this is what gives scenario isolation.
- **`src/support/hooks.ts`**:
  - `Before` calls `BrowserFixture.create({ headless: true, viewport: { width: 1280, height: 800 }, recordVideo: true })`. Headless is hardcoded `true` at this call site — the fixture itself already accepts a `headless` option, it's just never varied.
  - `After` always takes a full-page screenshot and attaches it to the Cucumber report via `this.attach(screenshot, 'image/png')`, regardless of pass/fail. Only when `result.status === Status.FAILED` does it additionally write a second copy to disk at `test-results/screenshots/<safe-scenario-name>-<timestamp>.png`. It then tears the fixture down; if teardown itself throws, that error is re-thrown after a best-effort cleanup attempt.

## A verified gotcha: the `pretest` mkdir script

`package.json`'s `pretest` script is `rimraf reports test-results && mkdir reports test-results\screenshots test-results\videos` — Windows-style paths. On Linux/macOS (including the `ubuntu-latest` runner this repo's CI uses), the shell consumes that single backslash as an escape character, so it creates one flat directory literally named `test-results\screenshots` (backslash included in the name) instead of the nested `test-results/screenshots/`.

This has been verified to NOT currently break anything: Playwright's `page.screenshot({ path })` and its video recording both create their target directory on demand before writing (`mkdirIfNeeded`), independent of whatever `pretest` did. Treat this script as dead/cosmetic — don't rely on it to guarantee a directory exists, and don't assume screenshots or videos are broken just because it's wrong. If you do fix it, the portable form is `mkdir -p reports test-results/screenshots test-results/videos`.

## If asked to wire up a `HEADLESS` env var

The fixture already supports this end-to-end via its `options.headless` parameter. The only change needed is in `hooks.ts`'s `Before` hook — e.g. `headless: process.env.HEADLESS === 'false' ? false : true` — nothing else in the chain needs to change.

## A stale reference in `tsconfig.json` — verified harmless, but worth knowing about

`tsconfig.json`'s `include` array lists `src/step-definitions/login.steps.ts` explicitly — a leftover from before the suite was renamed to `practice-test-login.steps.ts` (the same old naming the README used to wrongly describe). This was tested directly: `npm run build` (`tsc`) still exits `0` with this stale entry present, because a non-glob path in TypeScript's `include` that doesn't exist is silently ignored rather than erroring — `src/**/*.ts` already covers the real file regardless. Treat it as a harmless leftover, not a build blocker; clean it up opportunistically rather than as a required fix.

While checking that, two things worth confirming rather than assuming: `npm run build` (`tsc`) genuinely type-checks and fails on a real type error (verified by injecting one — exit code `2`), and so does `npm test` itself. `ts-node/register` (loaded via `cucumber.js`'s `requireModule`, with no `transpileOnly` set anywhere in this repo) also performs real type-checking at require time — injecting the same type error made `cucumber-js --dry-run` fail with exit code `1` before any scenario ran. So there's no gap where a type error slips through `npm test`/CI just because `tsc` isn't explicitly invoked there — both paths catch it.