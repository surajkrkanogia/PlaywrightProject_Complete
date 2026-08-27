import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page } from '@playwright/test';

/**
 * CustomWorld is shared across all steps within a single scenario.
 * Cucumber creates a fresh instance per scenario, so state never leaks
 * between tests even when they run in parallel.
 */
export class CustomWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  accountEmail = '';
  accountPassword = '';

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);
