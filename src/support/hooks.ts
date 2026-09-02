import { Before, After, Status } from '@cucumber/cucumber';
import { BrowserFixture } from '../fixtures/base';
import { CustomWorld } from './world';

// Runs before every scenario: fresh, isolated browser context + page.
Before(async function (this: CustomWorld) {
  const fixture = await BrowserFixture.create({
    headless: true,
    viewport: { width: 1280, height: 800 },
    recordVideo: true,
  });

  this.attachFixture(fixture);
});

// Runs after every scenario: embed a screenshot in the Cucumber report and keep a
// failure copy on disk for troubleshooting and artifact collection.
After(async function (this: CustomWorld, { result, pickle }) {
  try {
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

    await this.fixture?.teardown();
  } catch (error) {
    // Keep the scenario result focused on the test outcome while ensuring cleanup continues.
    await this.fixture?.teardown().catch(() => undefined);
    throw error;
  }
});
