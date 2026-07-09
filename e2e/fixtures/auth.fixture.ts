import { test as base } from './base.fixture';
import { LoginPage } from '../pages/LoginPage';

// Extend base fixture to automatically log in before each test
export const test = base.extend({
  page: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('admin', 'password123');
    await page.waitForURL('**/dashboard');
    await use(page);
  },
});

export { expect } from '@playwright/test';
