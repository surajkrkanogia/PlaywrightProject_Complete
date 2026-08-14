import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

Given('I am on the SauceDemo login page', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.goto();
});

When(
  'I log in with username {string} and password {string}',
  async function (this: CustomWorld, username: string, password: string) {
    const loginPage = new LoginPage(this.page);
    await loginPage.login(username, password);
  }
);

Then('I should be redirected to the inventory page', async function (this: CustomWorld) {
  const inventoryPage = new InventoryPage(this.page);
  expect(await inventoryPage.isLoaded()).toBeTruthy();
});

Then('I should see the page title {string}', async function (this: CustomWorld, expectedTitle: string) {
  const inventoryPage = new InventoryPage(this.page);
  expect(await inventoryPage.getTitleText()).toBe(expectedTitle);
});

Then('I should see an error message containing {string}', async function (this: CustomWorld, expectedText: string) {
  const loginPage = new LoginPage(this.page);
  const actualText = await loginPage.getErrorText();
  expect(actualText).toContain(expectedText);
});