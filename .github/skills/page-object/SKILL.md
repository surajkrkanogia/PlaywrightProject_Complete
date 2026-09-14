---
name: page-object
description: Conventions for Page Object classes in this repo — constructor shape, locator strategy and priority order, and what does and doesn't belong in a page object. Use this when asked to create or modify a page object, or to review one for consistency.
---

# Page Object conventions in this repo

Two page objects exist today and are the reference pattern: `src/pages/PracticeTestLoginPage.ts` and `src/pages/PracticeTestLoggedInPage.ts`.

## Contract (verified from both files)

- Constructor takes `page: Page` only, stored as `readonly page: Page`.
- Every locator is a `readonly Locator` property, initialized in the constructor — never computed inline inside a method.
- Action methods are `async ...(): Promise<void>` (`goto()`, `login()`, `logout()`) — plain interactions, no assertions inside them.
- No `expect()` calls anywhere in a page object. Neither `PracticeTestLoginPage` nor `PracticeTestLoggedInPage` imports `expect`; assertions live in the step definitions instead (see the `cucumber-bdd` skill), e.g. `await expect(loginPage.usernameError).toBeVisible();`.

## Locator priority actually used here, strongest first

1. `getByRole(role, { name })` — used for the username/password textboxes, the submit button, the "Logged In Successfully" heading, and the logout link.
2. `getByLabel` — not currently used in this repo, but preferred over placeholder/text when a field has a label.
3. `getByPlaceholder` — not currently used in this repo.
4. `getByTestId` — not currently used in this repo.
5. `getByText(text, { exact: true })` — used only where there's no accessible role to hook into: the five tab links (Courses/Practice/AI Workshop/Blog/Contact) and the two inline error messages. `PracticeTestLoginPage` chains `.first()` after several of these — a sign the text isn't guaranteed unique on the page. If you add a new `getByText` locator, check whether you need `.first()` too, or whether a role/label-based locator would avoid the ambiguity entirely.

Avoid CSS selectors and XPath — neither existing page object uses them, and there's no precedent for it here.

## A naming inconsistency to know about, not to silently fix

`PracticeTestLoginPage.ClickTab()` is PascalCase while every other method (`goto`, `login`, `logout`) is camelCase. Match the dominant camelCase convention for anything new you add. Don't rename the existing method as a drive-by fix while working on something else — every step definition that clicks a tab calls `ClickTab()` by that exact name, so a rename is its own change, not a side effect of an unrelated task.

## Adding a new page object

Create it under `src/pages/`, PascalCase filename matching the class name, following the exact constructor/locator/method shape above.