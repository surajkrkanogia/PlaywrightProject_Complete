# pw-cucumber-e2e

A minimal, working E2E automation framework: **Playwright + TypeScript + Cucumber BDD + HTML reporting**.

Target app: [saucedemo.com](https://www.saucedemo.com/) — a public site built specifically for QA practice, so nothing here depends on credentials you don't have.

An MCP server layer lives in `mcp-server/` — it exposes this suite's test execution and reporting as tools for an LLM client (Claude Desktop, Claude Code, etc.) to call. See `mcp-server/README.md` for setup, and note the terminology distinction explained there: it's a *server* exposing tools, not an *agent* with its own decision loop.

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
│   └── login.feature          # Gherkin scenarios (business-readable)
├── src/
│   ├── pages/                 # Page Object Model
│   │   ├── LoginPage.ts
│   │   └── InventoryPage.ts
│   ├── step-definitions/
│   │   └── login.steps.ts     # Glue between Gherkin and Playwright actions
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

Requires Node.js 18+.

```bash
npm install
npm run install:browsers     # downloads the Chromium binary Playwright needs
```

## Run the tests

```bash
npm test                     # runs everything headless, writes reports/cucumber-report.json + .html
```

Watch it run in a real browser window instead of headless:

```bash
HEADLESS=false npm test
```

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

## How a single scenario flows, end to end

1. Cucumber reads `features/login.feature`, matches each line to a function in `login.steps.ts` via the `{string}` / plain-text patterns.
2. `BeforeAll` (once) launches one shared Chromium browser.
3. `Before` (every scenario) opens a fresh `BrowserContext` + `Page` — this is what gives you test isolation without relaunching the browser each time.
4. The step calls into `LoginPage` / `InventoryPage`, which hold the actual selectors and Playwright calls.
5. Assertions use Playwright's `expect` from `@playwright/test`.
6. `After` (every scenario) screenshots on failure, attaches it to the report, and closes the context.
7. `AfterAll` closes the browser.
8. `generate-report.js` turns the raw JSON into the dashboard.

## What's deliberately left out (next steps once this feels solid)

- **CI wiring** (Jenkins/GitHub Actions) — trivial to add once you trust the local run: `npm ci && npm run install:browsers && npm run test:report`.
- **Environment/config layer** (`.env`, multiple environments) — right now the base URL is hardcoded in `LoginPage.ts`; extract it once you have more than one target environment.
- **Parallel execution** — Cucumber supports `--parallel <n>`; not enabled here because debugging a beginner framework is easier single-threaded first.
- **A real agent loop** — `mcp-server/` gives an agent the *tools*; it doesn't include the loop that decides when to call them. See `mcp-server/README.md`'s "Building a standalone agent" section for what that would take.
