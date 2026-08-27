import { Locator, Page } from '@playwright/test';

export class PracticeTestLoggedInPage {
  readonly page: Page;
  readonly successHeading: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.successHeading = page.getByRole('heading', { name: 'Logged In Successfully', exact: true });
    this.logoutLink = page.getByRole('link', { name: 'Log out' });
  }

  async logout(): Promise<void> {
    await this.logoutLink.click({ noWaitAfter: true });
  }
}