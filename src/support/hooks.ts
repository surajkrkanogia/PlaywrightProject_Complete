import { Before, After, BeforeAll, AfterAll, Status } from '@cucumber/cucumber';
import { chromium, Browser } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { baseURL } from '../../playwright.config';
import { CustomWorld } from './world';

let browser: Browser;

// Runs once before any scenario starts.
BeforeAll(async function () {
  browser = await chromium.launch({
    headless: false,
  });
});

// Runs before every scenario: fresh, isolated browser context + page.
Before(async function (this: CustomWorld) {
  this.browser = browser;
  this.context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    baseURL,
    recordVideo: {
      dir: 'test-results/videos',
      size: { width: 1280, height: 800 },
    },
  });
  this.page = await this.context.newPage();
});

// Runs after every scenario: embed a screenshot in the Cucumber report and keep a
// failure copy on disk for troubleshooting and artifact collection.
After(async function (this: CustomWorld, { result, pickle }) {
  if (this.page) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    this.attach(screenshot, 'image/png');

    if (result?.status === Status.FAILED) {
      const safeName = pickle.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      await this.page.screenshot({
        path: `test-results/screenshots/${safeName}-${Date.now()}.png`,
        fullPage: true,
      });
    }
  }

  const video = this.page?.video();
  await this.context?.close();

  if (video) {
    await this.attach(await readFile(await video.path()), 'video/webm');
  }
});

// Runs once after all scenarios finish.
AfterAll(async function () {
  await browser?.close();
});
