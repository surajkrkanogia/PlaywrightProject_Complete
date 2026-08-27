import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { PracticeTestLoggedInPage } from '../pages/PracticeTestLoggedInPage';
import { PracticeTestLoginPage } from '../pages/PracticeTestLoginPage';
import { CustomWorld } from '../support/world';

Given('I am on the Practice Test Automation login page', async function (this: CustomWorld) {
  const loginPage = new PracticeTestLoginPage(this.page);
  await loginPage.goto();
});

When('I log in with the valid practice credentials', async function (this: CustomWorld) {
  const loginPage = new PracticeTestLoginPage(this.page);
  await loginPage.login(
    process.env.PRACTICE_TEST_USERNAME ?? 'student',
    process.env.PRACTICE_TEST_PASSWORD ?? 'Password123'
  );
});

When(
  'I log in with username {string} and password {string}',
  async function (this: CustomWorld, username: string, password: string) {
    const loginPage = new PracticeTestLoginPage(this.page);
    await loginPage.login(username, password);
  },
);

Then('I should see the successful login page', async function (this: CustomWorld) {
  const loggedInPage = new PracticeTestLoggedInPage(this.page);
  await expect(loggedInPage.successHeading).toBeVisible();
  await expect(loggedInPage.logoutLink).toBeVisible();
});

When('I log out', async function (this: CustomWorld) {
  const loggedInPage = new PracticeTestLoggedInPage(this.page);
  await loggedInPage.logout();
});

Then('I should be returned to the practice login page', async function (this: CustomWorld) {
  const loginPage = new PracticeTestLoginPage(this.page);
  await expect(loginPage.submitButton).toBeVisible();
});

Then('I should see the invalid username error', async function (this: CustomWorld) {
  const loginPage = new PracticeTestLoginPage(this.page);
  await expect(loginPage.usernameError).toBeVisible();
});

Then('I should see the invalid password error', async function (this: CustomWorld) {
  const loginPage = new PracticeTestLoginPage(this.page);
  await expect(loginPage.passwordError).toBeVisible();
});