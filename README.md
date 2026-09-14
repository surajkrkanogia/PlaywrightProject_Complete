# Playwright Automation Framework

E2E automation framework built with:

- **Playwright**
- **TypeScript**
- **Cucumber.js / Gherkin**
- **Page Object Model**
- **HTML Reporting**
- **AI Agents & Skills**
- **Playwright MCP**
- **GitHub MCP**

The framework uses **Cucumber.js as the test runner**. Playwright is used for browser automation and assertions, but Playwright Test is **not** the test runner.

---

# 1. Prerequisites

Before setting up the project, install:

| Software | Requirement |
|---|---|
| Node.js | 18+ |
| npm | Comes with Node.js |
| Git | Latest recommended |
| VS Code | Recommended IDE |
| GitHub access | Required to clone the repository |

Verify the installations:

```bash
node --version
npm --version
git --version
```

---

# 2. Clone the Repository

Clone the repository:

```bash
git clone https://github.com/surajkrkanogia/PlaywrightProject_Complete.git
```

Move into the project:

```bash
cd PlaywrightProject_Complete
```

Open the project in VS Code:

```bash
code .
```

---

# 3. Install Project Dependencies

From the project root:

```bash
npm install
```

This installs the dependencies defined in `package.json`, including:

- Playwright
- Cucumber.js
- TypeScript
- ts-node
- HTML reporting packages
- Supporting dependencies

---

# 4. Install Playwright Browser

The framework currently uses **Chromium**.

Install the required browser:

```bash
npm run install:browsers
```

This runs:

```bash
playwright install --with-deps chromium
```

---

# 5. Verify the Setup

Run the complete test suite:

```bash
npm test
```

If the setup is successful, Cucumber will discover and execute the feature files under:

```text
features/
```

The framework currently launches Chromium in headless mode.

---

# 6. Run Tests by Tag

Tests can be executed using Cucumber tags.

For example:

```bash
npm run test:tagged "@smoke"
```

Or:

```bash
npm run test:tagged "@regression"
```

Check the feature files for the tags currently used by the project.

---

# 7. Generate the HTML Report

After test execution:

```bash
npm run report
```

Or run the tests and generate the report together:

```bash
npm run test:report
```

The report is generated under:

```text
reports/html-dashboard/index.html
```

The report provides information such as:

- Scenario status
- Step status
- Execution duration
- Failure information
- Failure screenshots

---

# 8. Project Structure

```text
PlaywrightProject_Complete/
│
├── .github/
│   ├── agents/
│   │   ├── playwright-test-planner.agent.md
│   │   ├── playwright-test-generator.agent.md
│   │   ├── playwright-test-healer.agent.md
│   │   └── playwright-test-reviewer.agent.md
│   │
│   ├── skills/
│   │   ├── playwright-framework/
│   │   ├── page-object/
│   │   ├── cucumber-bdd/
│   │   └── test-healing/
│   │
│   └── workflows/
│
├── .vscode/
│   └── mcp.json
│
├── features/
│   └── *.feature
│
├── src/
│   ├── data/
│   ├── fixtures/
│   ├── pages/
│   ├── step-definitions/
│   └── support/
│
├── AGENTS.md
├── cucumber.js
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

---

# 9. How a Test Works

A test follows this flow:

```text
Feature File
     ↓
Cucumber Step Definition
     ↓
Page Object
     ↓
Playwright
     ↓
Browser
```

### Feature File

Business-readable scenario:

```gherkin
Scenario: Successful login
  Given I navigate to the login page
  When I enter valid credentials
  And I click the Submit button
  Then I should be logged in successfully
```

### Step Definition

Maps the Gherkin steps to executable TypeScript code.

### Page Object

Contains the locators and UI interactions for the page.

### Playwright

Interacts with the browser and performs browser-level assertions.

---

# 10. Page Object Guidelines

Page Objects are located under:

```text
src/pages/
```

Follow these rules:

- Pass the existing `page` instance to the Page Object.
- Keep locators inside Page Objects.
- Keep UI interactions inside Page Objects.
- Keep assertions in step definitions.
- Prefer Playwright semantic locators.
- Reuse existing Page Objects where possible.

Recommended locator priority:

```text
1. getByRole()
2. getByLabel()
3. getByPlaceholder()
4. getByTestId()
5. getByText()
6. CSS/XPath only when justified
```

Avoid fixed waits such as:

```typescript
page.waitForTimeout(...)
```

Use Playwright's built-in waiting and web-first assertions instead.

---

# 11. Test Data

Test data is maintained under:

```text
src/data/
```

For example:

```text
src/data/practice-test-users.json
```

Do not commit:

- Production credentials
- Passwords
- API keys
- Access tokens
- Secrets
- Sensitive environment information

---

# 12. Browser Lifecycle

Browser lifecycle is managed centrally by the framework.

Relevant files include:

```text
src/fixtures/base.ts
src/support/world.ts
src/support/hooks.ts
```

The framework creates the browser/context/page required for each scenario.

This provides scenario isolation.

**Do not create a separate browser lifecycle inside individual step definitions or Page Objects.**

---

# 13. Important Configuration Files

## `cucumber.js`

Controls Cucumber execution, including:

- Feature files
- Step definitions
- Hooks
- Report configuration

## `playwright.config.ts`

Provides the framework's Playwright configuration, including the `baseURL` consumed by the existing browser fixture.

> The `projects` and `testDir` settings in this file are Playwright Test concepts. They do not make this project a Playwright Test-runner project.

## `AGENTS.md`

Contains repository-level development rules and instructions for AI-assisted development.

Read this file before making framework-level changes.

---

# 14. AI-Assisted Development

This repository includes an AI-assisted development layer to help engineers:

- Plan test scenarios
- Generate automated tests
- Investigate failures
- Review test changes

The AI layer consists of:

```text
AI Agent
    ↓
Repository Rules / Skills
    ↓
MCP Tools
    ↓
Repository / Browser / GitHub
    ↓
Test Development
```

The important components are:

```text
Agents
Skills
MCP
AGENTS.md
```

Each has a different responsibility.

---

# 15. AI Agents

AI Agents are specialized assistants with a defined responsibility.

The repository currently contains four agents:

| Agent | Purpose |
|---|---|
| **Planner** | Creates a test implementation plan |
| **Generator** | Generates Playwright TypeScript tests |
| **Healer** | Investigates and fixes legitimate test failures |
| **Reviewer** | Performs a read-only quality review |

Agents are located under:

```text
.github/agents/
```

The agents are designed to work with the existing framework rather than introducing a separate test architecture.

For example, the Generator should understand the existing:

- Cucumber structure
- Step definitions
- Page Objects
- Fixtures
- Framework rules
- Locator conventions

before generating a test.

---

# 16. Skills

Skills are reusable instructions that provide specialized knowledge to an AI Agent.

Skills are located under:

```text
.github/skills/
```

Current skills include:

```text
.github/skills/
├── playwright-framework/
├── page-object/
├── cucumber-bdd/
└── test-healing/
```

Examples:

### Page Object Skill

Provides guidance on:

- Page Object structure
- Locators
- Page interactions
- Framework conventions

### Cucumber BDD Skill

Provides guidance on:

- Feature files
- Gherkin
- Step definitions
- Cucumber conventions

### Playwright Framework Skill

Provides guidance on the framework's Playwright architecture and conventions.

### Test Healing Skill

Provides guidance for investigating and resolving test failures without weakening the test.

---

# 17. Agent vs Skill

A simple way to understand the difference:

```text
Agent = WHO performs the task

Skill = HOW the task should be performed
```

For example:

```text
Generator Agent
      ↓
Uses Page Object Skill
      ↓
Uses Cucumber Skill
      ↓
Generates the test
```

The Agent is responsible for the overall task, while Skills provide reusable instructions for specific areas.

---

# 18. MCP

**MCP stands for Model Context Protocol.**

MCP provides a standardized way for an AI assistant or agent to interact with external tools and systems.

In this project, MCP connects the AI workflow to tools such as:

```text
AI Agent
    │
    ├── Playwright MCP
    │       └── Browser interaction
    │
    └── GitHub MCP
            └── GitHub repository context
```

MCP is different from an AI Agent.

The Agent decides **what needs to be done**.

MCP provides tools that allow the Agent to **interact with external systems**.

---

# 19. Playwright MCP

The project uses Playwright MCP for browser interaction.

It allows the AI workflow to interact with a real browser environment.

Conceptually:

```text
AI Agent
   ↓
Playwright MCP
   ↓
Browser
   ↓
Application
```

An agent can use browser interaction to investigate scenarios such as:

```text
Navigate
   ↓
Inspect page
   ↓
Find elements
   ↓
Click / Type
   ↓
Observe result
   ↓
Investigate behavior
```

This is particularly useful when generating or investigating UI tests.

For example, during test investigation, the AI can:

1. Navigate to the application.
2. Inspect the page.
3. Identify relevant elements.
4. Perform an interaction.
5. Observe the resulting page.
6. Use the observed behavior as context for the investigation.

This provides actual browser context instead of relying only on assumptions.

---

# 20. GitHub MCP

The project also uses GitHub MCP.

Configuration is maintained in:

```text
.vscode/mcp.json
```

The current GitHub MCP configuration enables read-only access to:

```text
context
repos
pull_requests
issues
```

GitHub MCP can provide repository-related context such as:

- Repository files
- Repository information
- Pull requests
- Issues
- Development context

The current configuration is **read-only**.

This means GitHub MCP is used to retrieve context rather than modify GitHub data.

---

# 21. Why MCP Is Useful

Consider a failing automation test.

Without external tools, an AI may work mainly from the error message and the context supplied to it:

```text
Test Failure
     ↓
AI reads error
     ↓
AI reasons from available context
     ↓
AI suggests a fix
```

With MCP:

```text
Test Failure
     ↓
AI Agent
     ↓
Reads repository rules
     ↓
Reads relevant code
     ↓
Uses Playwright MCP
     ↓
Investigates browser behavior
     ↓
Uses GitHub MCP when repository context is required
     ↓
Identifies root cause
     ↓
Proposes appropriate fix
```

The key idea is:

> **MCP gives the AI access to tools and external context. It does not define the Agent's workflow.**

---

# 22. Agents + Skills + MCP Together

The components work together.

For example, consider the **Healer Agent**.

```text
Test Failure
     ↓
Healer Agent
     ↓
Reads AGENTS.md
     ↓
Uses Test-Healing Skill
     ↓
Reads relevant framework code
     ↓
Uses Playwright MCP
     ↓
Investigates browser behavior
     ↓
Uses GitHub MCP when repository context is required
     ↓
Identifies root cause
     ↓
Follows framework conventions
     ↓
Proposes / applies the appropriate fix
```

Each component has a different responsibility:

| Component | Responsibility |
|---|---|
| **Agent** | Defines and performs the task |
| **Skill** | Provides specialized instructions |
| **MCP** | Provides access to external tools/context |
| **AGENTS.md** | Defines repository-level rules |
| **Playwright** | Performs browser automation |
| **GitHub MCP** | Provides GitHub context |

---

# 23. MCP Configuration

MCP servers are configured in:

```text
.vscode/mcp.json
```

The project currently contains:

```text
Playwright MCP
GitHub MCP
```

A normal developer does **not** need MCP to execute the test suite.

This command:

```bash
npm test
```

runs the Cucumber automation independently.

MCP is primarily used for the **AI-assisted development workflow**.

---

# 24. Development Rules

Before creating or modifying tests:

1. Read `AGENTS.md`.
2. Check whether a suitable Page Object already exists.
3. Reuse existing step definitions where possible.
4. Follow the existing locator strategy.
5. Keep assertions meaningful and specific.
6. Do not add fixed waits.
7. Do not duplicate browser/context/page lifecycle.
8. Do not introduce Playwright Test as the test runner.
9. Do not commit credentials or secrets.
10. Follow the existing Cucumber + Page Object architecture.

Most importantly:

> **Never weaken an assertion just to make a test pass.**

A test should pass because the expected behavior actually occurred.

---

# 25. Common Commands

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run install:browsers` | Install Chromium |
| `npm test` | Run all tests |
| `npm run test:tagged "@smoke"` | Run tests by tag |
| `npm run report` | Generate HTML report |
| `npm run test:report` | Run tests and generate report |
| `npm run build` | Compile TypeScript |

---

# 26. New Joiner Quick Setup

If you are joining the project for the first time:

```bash
# 1. Clone the repository
git clone https://github.com/surajkrkanogia/PlaywrightProject_Complete.git

# 2. Enter the project
cd PlaywrightProject_Complete

# 3. Install dependencies
npm install

# 4. Install Chromium
npm run install:browsers

# 5. Run the test suite
npm test

# 6. Generate the HTML report
npm run report
```

Then open:

```text
reports/html-dashboard/index.html
```

If the tests execute successfully and the report is generated, the basic local setup is complete.

---

# 27. First Things a New Joiner Should Read

After setting up the project, read these in order:

```text
1. README.md
      ↓
2. AGENTS.md
      ↓
3. cucumber.js
      ↓
4. src/support/
      ↓
5. src/fixtures/
      ↓
6. src/pages/
      ↓
7. src/step-definitions/
      ↓
8. .github/skills/
      ↓
9. .github/agents/
      ↓
10. .vscode/mcp.json
```

This gives a new engineer an understanding of:

- How tests are executed
- How browser lifecycle is managed
- How Page Objects work
- How Cucumber steps are implemented
- How AI Agents work
- How Skills provide instructions
- How MCP provides external tools

---

# 28. Before Raising a PR

Before pushing changes:

```bash
npm test
npm run build
npm run report
```

Review:

- Test results
- HTML report
- Failure screenshots
- Changed files
- Unnecessary framework changes
- Credentials/secrets accidentally added

For test changes, verify that the scenario validates the intended behavior and does not merely produce a passing result.

---

# 29. CI

GitHub Actions workflows are located under:

```text
.github/workflows/
```

The repository currently contains workflows for:

- Playwright test execution
- Copilot environment setup
- CodeQL analysis

Tests should pass locally before raising a PR.

---

# Quick Reference

## Test Architecture

```text
Feature
   ↓
Step Definition
   ↓
Page Object
   ↓
Playwright
   ↓
Browser
```

## AI Architecture

```text
Agent
   ↓
Skills + AGENTS.md
   ↓
MCP Tools
   ↓
Repository / Browser / GitHub
   ↓
AI-assisted Test Development
```

## AI Components

```text
Agent
= WHO performs the task

Skill
= HOW the task should be performed

MCP
= TOOLS / CONTEXT available to the AI

AGENTS.md
= REPOSITORY RULES
```

## New Joiner Setup

```text
Clone
  ↓
npm install
  ↓
npm run install:browsers
  ↓
npm test
  ↓
npm run report
  ↓
Open HTML report
```

The framework is now ready for development.