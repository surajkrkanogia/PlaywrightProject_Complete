import { Browser, BrowserContext, Page, chromium } from '@playwright/test';
import { baseURL } from '../../playwright.config';

export interface BrowserFixtureOptions {
  headless?: boolean;
  viewport?: { width: number; height: number };
  recordVideo?: boolean;
}

export class BrowserFixture {
  readonly browser: Browser;
  readonly context: BrowserContext;
  readonly page: Page;
  readonly baseURLValue: string;

  private constructor(browser: Browser, context: BrowserContext, page: Page) {
    this.browser = browser;
    this.context = context;
    this.page = page;
    this.baseURLValue = baseURL;
  }

  static async create(options: BrowserFixtureOptions = {}): Promise<BrowserFixture> {
    const browser = await chromium.launch({
      headless: options.headless ?? true,
    });

    const viewport = options.viewport ?? { width: 1280, height: 720 };
    const context = await browser.newContext({
      viewport,
      baseURL,
      recordVideo:
        options.recordVideo === false
          ? undefined
          : {
              dir: 'test-results/videos',
              size: viewport,
            },
    });

    const page = await context.newPage();
    return new BrowserFixture(browser, context, page);
  }

  async teardown(): Promise<void> {
    try {
      await this.page.close();
    } catch {
      // Ignore close errors during cleanup.
    }

    try {
      await this.context.close();
    } catch {
      // Ignore close errors during cleanup.
    }

    try {
      await this.browser.close();
    } catch {
      // Ignore close errors during cleanup.
    }
  }
}
