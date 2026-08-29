import { Locator, Page } from '@playwright/test';
import path from 'path';

export class PracticeTestLoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;
  readonly coursesTab: Locator;
  readonly practiceTab: Locator;
  readonly aiWorkshopTab: Locator;
  readonly blogTab: Locator;
  readonly contactTab: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.usernameError = page.getByText('Your username is invalid!', { exact: true }).first();
    this.passwordError = page.getByText('Your password is invalid!', { exact: true }).first();
    this.coursesTab = page.getByText('Courses', { exact: true }).first();
    this.practiceTab = page.getByText('Practice', { exact: true }).first();
    this.aiWorkshopTab = page.getByText('AI Workshop', { exact: true }).first();
    this.blogTab = page.getByText('Blog', { exact: true }).first();
    this.contactTab = page.getByText('Contact', { exact: true }).first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/practice-test-login/', { waitUntil: 'domcontentloaded' });
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async ClickTab(tab: string): Promise<void> {
    const tabLower = tab.toLowerCase();
    switch (tabLower) {
      case 'courses':
        await this.coursesTab.click();
        break;
      case 'practice':
        await this.practiceTab.click();
        break;
      case 'ai workshop':
        await this.aiWorkshopTab.click();
        break;
      case 'blog':
        await this.blogTab.click();
        break;
      case 'contact':
        await this.contactTab.click();
        break;
    }
  }
}