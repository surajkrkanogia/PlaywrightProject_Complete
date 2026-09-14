# PLaywright Automation Framework

A minimal, working E2E automation framework: **Playwright + TypeScript + Cucumber BDD + HTML reporting**.

Target app: [practicetestautomation.com](https://practicetestautomation.com/practice-test-login/) — a public site built specifically for QA practice, so nothing here depends on credentials you don't have.

## Why each piece exists

| Piece | Role |
| --- | --- |
| **Playwright** | Drives the actual browser (click, fill, navigate, assert). Only Chromium is launched — `src/fixtures/base.ts` hardcodes `chromium.launch()`. |
| **TypeScript** | Type safety on selectors, page objects, step arguments — catches typos before runtime |
| **Cucumber** | Parses `.feature` files (Gherkin) and maps each line to a step definition function. This is the actual test runner — there is no separate Playwright Test runner in play. |
| **Page Object Model** (`src/pages`) | Isolates selectors/actions per page so a UI change means editing one file, not fifteen step definitions |
| **Fixture** (`src/fixtures/base.ts`) | `BrowserFixture` — launches the shared Chromium browser and hands back a `browser`/`context`/`page` triple. This is also where the `baseURL` export from `playwright.config.ts` actually gets consumed. |
| **World** (`src/support/world.ts`) | Per-scenario state container — holds the live `page`/`context` so steps can share them |
| **Hooks** (`src/support/hooks.ts`) | Browser lifecycle: fresh isolated context + page per scenario (via the fixture), auto-screenshot on failure |
| **multiple-cucumber-html-reporter** | Turns the raw JSON Cucumber output into a browsable pass/fail dashboard |

**Note on `playwright.config.ts`:** it exists mainly to export the `baseURL` constant that the fixture reads. Its `projects` array (chromium/firefox/webkit), `testDir`, and reporter settings are Playwright Test concepts that this Cucumber-driven suite does not consult — don't assume multi-browser coverage exists just because the config file lists three browsers.

## Folder structure

```
PlaywrightProject_Complete/
├── AGENTS.md                          # Canonical project rules for all AI agents
├── .github/
│   ├── agents/                        # Custom Copilot agents scoped to this repo (see below)
│   │   ├── playwright-test-planner.agent.md
│   │   ├── playwright-test-generator.agent.md
│   │   ├── playwright-test-healer.agent.md
│   │   └── playwright-test-reviewer.agent.md
│   ├── skills/                        # Agent Skills — narrow, on-demand how-to guides (see below)
│   │   ├── playwright-framework/SKILL.md
│   │   ├── page-object/SKILL.md
│   │   ├── cucumber-bdd/SKILL.md
│   │   └── test-healing/SKILL.md
│   ├── copilot-instructions.md        # One-line pointer to AGENTS.md, kept for Copilot surfaces that don't read AGENTS.md
│   └── workflows/                     # GitHub Actions (see CI section below)
├── features/
│   └── practice-test-login.feature    # Gherkin scenarios (business-readable)
├── src/
│   ├── data/
│   │   └── practice-test-users.json   # Test credentials, overridable via env vars
│   ├── fixtures/
│   │   └── base.ts                    # BrowserFixture: owns browser/context/page lifecycle
│   ├── pages/                         # Page Object Model
│   │   ├── PracticeTestLoginPage.ts
│   │   └── PracticeTestLoggedInPage.ts
│   ├── step-definitions/
│   │   └── practice-test-login.steps.ts   # Glue between Gherkin and Playwright actions
│   └── support/
│       ├── world.ts                   # Custom Cucumber World (shared per-scenario state)
│       ├── hooks.ts                   # Before/After lifecycle, failure screenshots
│       └── generate-report.js         # Builds the HTML dashboard from JSON output
├── cucumber.js                        # Cucumber config (paths, formatters)
├── playwright.config.ts               # Exports `baseURL`; projects/testDir unused by this runner
├── tsconfig.json
├── package.json
└── reports/                           # Generated on run (git-ignored)
```

## Setup

Requires Node.js 18+ (CI currently runs on Node 24).

```
npm install
npm run install:browsers     # downloads the Chromium binary Playwright needs
```

## Run the tests

```
npm test                     # runs everything headless, writes reports/cucumber-report.json + .html
```

Browsers launch headless — `src/support/hooks.ts` hardcodes `headless: true` when it creates the fixture for each scenario. There's currently no `HEADLESS` env var wired up to change that; if you need a headed run for debugging, edit the `headless` value in `hooks.ts` locally.

Run only a subset by tag (e.g. just the smoke scenario):

```
npm run test:tagged "@smoke"
```

## Generate the report dashboard

```
npm run report                # reads reports/cucumber-report.json, builds reports/html-dashboard/index.html
```

Or do both in one shot:

```
npm run test:report
```

Open `reports/html-dashboard/index.html` in a browser. It shows pass/fail counts, duration per scenario, each Gherkin step with its status, and — for any failed scenario — the embedded failure screenshot (captured automatically by the `After` hook in `hooks.ts`).

## How a single scenario flows, end to end

1. Cucumber reads `features/practice-test-login.feature`, matches each line to a function in `practice-test-login.steps.ts` via the `{string}` / plain-text / regex patterns.
2. `Before` (every scenario) asks `BrowserFixture` for a fresh, isolated `Browser` + `BrowserContext` + `Page` — this is what gives you test isolation without relaunching the browser each time.
3. The step calls into `PracticeTestLoginPage` / `PracticeTestLoggedInPage`, which hold the actual selectors and Playwright calls.
4. Assertions use Playwright's `expect` from `@playwright/test`, inside the step definitions — never inside the page objects.
5. `After` (every scenario) screenshots on failure, attaches it to the report, and tears the fixture down.
6. `generate-report.js` turns the raw JSON into the dashboard.

## CI

`.github/workflows/` already runs three workflows on GitHub Actions (`ubuntu-latest`):
- **`playwright.yml`** — installs deps, installs Chromium, runs `npm run test:report` on every push/PR to `main`/`master`, uploads the report + videos as an artifact.
- **`copilot-setup-steps.yml`** — the environment-bootstrap workflow Copilot coding agent runs before it works in this repo.
- **`codeql-analysis.yml`** — weekly + per-PR static analysis.

## AI agents for this repo

`AGENTS.md` at the project root is the master rulebook: it states this is a Cucumber project, not a Playwright Test project, and lists what agents are forbidden from doing here (converting the suite to Playwright Test, weakening assertions, adding fixed waits, etc.). It's read automatically by Copilot Chat's repo-wide instructions and by Copilot coding agent, and explicitly by the four custom agents below.

`.github/copilot-instructions.md` still exists, but only as a one-line pointer to `AGENTS.md` — Copilot code review and some Copilot Chat surfaces don't read `AGENTS.md` yet, so the pointer keeps them from finding an empty rulebook. It is not a second copy of the rules; don't add to it directly.

Four custom agents in `.github/agents/` build on `AGENTS.md`, meant to be used in sequence:

| Agent | Job | Writes to |
| --- | --- | --- |
| **Planner** | Explores the live app, drafts new Gherkin scenarios directly into `.feature` files, tagged `@draft` | `features/*.feature` only |
| **Generator** | Implements a `@draft` scenario's step definitions (or writes a new scenario from scratch if asked directly), then removes `@draft` once it passes | `features/`, `src/step-definitions/`, `src/pages/` (with approval) |
| **Healer** | Diagnoses and fixes a failing scenario without weakening it | The failing feature/step-definition pair (with approval for page objects) |
| **Reviewer** | Read-only quality gate before merge; flags weak or unfalsifiable assertions, locator-priority violations, and scope creep into fixtures/config | Nothing — files a review report only |

The Reviewer exists because of a real bug already in this repo: the tab-navigation check in `practice-test-login.steps.ts` resolves to `hasTabInUrl || (isNotLoginPage && currentUrl.length > 0)`, and the second half of that `||` is true for almost any URL — so the check barely tests anything despite looking like five real assertions (one per `Examples` row). It hasn't been fixed as part of this update; it's left as-is and flagged here so it's tracked rather than silently carried forward.

## Skills for this repo

Agent Skills are a distinct feature from the custom agents above: a skill is a narrow, single-purpose how-to guide that Copilot loads on its own when it decides one is relevant to the current prompt, rather than something you explicitly summon by name. They live in `.github/skills/<name>/SKILL.md` and work across Copilot cloud agent, Copilot code review, Copilot CLI, and VS Code agent mode.

`AGENTS.md` holds the rules that apply to nearly every task in this repo; skills hold the more detailed "how do I actually do X here" content that only needs loading when that specific task comes up. A skill shouldn't restate `AGENTS.md`'s rules — it should assume them and go one level more concrete.

| Skill | Covers |
| --- | --- |
| **`playwright-framework`** | How the `BrowserFixture`/`CustomWorld`/hooks lifecycle actually works, and exactly what `playwright.config.ts` does and doesn't control in this Cucumber-driven setup |
| **`page-object`** | The Page Object contract used by `PracticeTestLoginPage`/`PracticeTestLoggedInPage`, and the real locator-priority order in use |
| **`cucumber-bdd`** | How `features/practice-test-login.feature` and its step definitions are structured — tagging, `Background`, `Scenario Outline`, and the credential-loading pattern |
| **`test-healing`** | How to classify a failing scenario before touching code, and the rule against assertions that can't fail — using the tab-navigation bug above as the worked example |

**How the agents actually use these skills, precisely:** there is no frontmatter field on either side that links a specific agent to a specific skill — `.agent.md` frontmatter has no `skills:` property, and `SKILL.md` frontmatter has no field naming which agents should load it (confirmed against GitHub's published schema for both). GitHub's docs describe skills as something Copilot decides to load automatically based on matching your prompt against each skill's `description`, and that's documented for Copilot cloud agent, Copilot CLI, Copilot code review, and VS Code agent mode generally — but nothing in GitHub's docs confirms, one way or the other, whether that same automatic matching also runs *underneath* an active custom-agent persona, so don't assume it does. To make the link real rather than hopeful, the Generator and Planner agent files now explicitly tell the agent to go read the relevant `SKILL.md` at the point it's needed (e.g. before touching a page object) — that's a plain file-read instruction those agents can act on with their existing tools, not automatic skill injection.

## What's deliberately left out (next steps once this feels solid)

- **`HEADLESS` env var** — `hooks.ts` hardcodes headless mode; wiring it to an env var is a small, un-done change.
- **Environment/config layer** (`.env`, multiple environments) — `baseURL` is a single hardcoded constant in `playwright.config.ts`; extract it once you have more than one target environment.
- **Parallel execution** — Cucumber supports `--parallel <n>`; not enabled here because debugging a beginner framework is easier single-threaded first.
- **The tab-navigation assertion above** — needs a real fix (an exact URL substring or heading per tab) rather than the current near-tautology.