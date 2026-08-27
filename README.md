# pw-cucumber-e2e

A minimal, working E2E automation framework: **Playwright + TypeScript + Cucumber BDD + HTML reporting**.

Target app: [Practice Test Automation](https://practicetestautomation.com/practice-test-login/) — a public login practice page with deterministic valid and invalid credential scenarios.

## Why each piece exists

| Piece | Role |
|---|---|
| **Playwright** | Drives the actual browser (click, fill, navigate, assert) |
| **TypeScript** | Type safety on selectors, page objects, step arguments — catches typos before runtime |
| **Cucumber** | Parses `.feature` files (Gherkin) and maps each line to a step definition function |
| **Page Object Model** (`src/pages`) | Isolates selectors/actions per page so a UI change means editing one file, not fifteen step definitions |
| **World** (`src/support/world.ts`) | Per-scenario state container — holds the live `page`/`context` so steps can share them |
| **Hooks** (`src/support/hooks.ts`) | Browser lifecycle: one browser for the whole run, a fresh isolated context per scenario, auto-screenshot on failure |
| **multiple-cucumber-html-reporter** | Turns the raw JSON Cucumber output into a browsable pass/fail dashboard |

## Folder structure

```
pw-cucumber-e2e/
├── features/
│   └── practice-test-login.feature # Gherkin scenarios (business-readable)
├── src/
│   ├── pages/                 # Page Object Model
│   │   ├── PracticeTestLoginPage.ts
│   │   └── PracticeTestLoggedInPage.ts
│   ├── step-definitions/
│   │   └── practice-test-login.steps.ts # Glue between Gherkin and Playwright actions
│   └── support/
│       ├── world.ts           # Custom Cucumber World (shared per-scenario state)
│       ├── hooks.ts           # Before/After/BeforeAll/AfterAll
│       └── generate-report.js # Builds the HTML dashboard from JSON output
├── cucumber.js                 # Cucumber config (paths, formatters)
├── tsconfig.json
├── package.json
└── reports/                    # Generated on run (git-ignored)
```

## Setup

Requires Node.js 20+.

```bash
npm install
npm run install:browsers     # downloads the Chromium binary Playwright needs
```

## Run the tests

```bash
npm test                     # runs everything headless, writes reports/cucumber-report.json + .html
```

The Cucumber hook currently launches Chromium in headed mode. Every Cucumber scenario records a
WebM video in `test-results/videos/` and attaches it to the Cucumber report. The base URL is configured as
`https://practicetestautomation.com` in `playwright.config.ts` and reused by the Cucumber browser context.

Run only a subset by tag (e.g. just the smoke scenario):

```bash
npm run test:tagged "@smoke"
```

## Generate the report dashboard

```bash
npm run report                # reads reports/cucumber-report.json, builds reports/html-dashboard/index.html
```

Or do both in one shot:

```bash
npm run test:report
```

Open `reports/html-dashboard/index.html` in a browser. It shows pass/fail counts, duration per scenario, each Gherkin step with its status, and — for any failed scenario — the embedded failure screenshot (captured automatically by the `After` hook in `hooks.ts`).

Scenario videos remain available as `.webm` files in `test-results/videos/` after the test run.

## How a single scenario flows, end to end

1. Cucumber reads `features/practice-test-login.feature`, matching each line to a function in `practice-test-login.steps.ts`.
2. `BeforeAll` (once) launches one shared Chromium browser.
3. `Before` (every scenario) opens a fresh `BrowserContext` + `Page` — this is what gives you test isolation without relaunching the browser each time.
4. Steps call into `PracticeTestLoginPage` and `PracticeTestLoggedInPage`, which hold the selectors and Playwright actions.
5. Assertions use Playwright's `expect` from `@playwright/test`.
6. `After` (every scenario) screenshots on failure, attaches it to the report, and closes the context.
7. `AfterAll` closes the browser.
8. `generate-report.js` turns the raw JSON into the dashboard.

## What's deliberately left out (next steps once this feels solid)

- **CI wiring** (Jenkins/GitHub Actions) — trivial to add once you trust the local run: `npm ci && npm run install:browsers && npm run test:report`.
- **Environment/config layer** — the base URL is centralized in `playwright.config.ts`; add environment-specific configuration when additional targets are introduced.
- **Parallel execution** — Cucumber supports `--parallel <n>`; not enabled here because debugging a beginner framework is easier single-threaded first.
