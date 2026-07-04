import { test, expect } from '../../fixtures/auth.fixture';

test.describe('Logout Flow', () => {
  test('should display user greeting and logout button when logged in', async ({ page }) => {
    await expect(page.getByTestId('header')).toBeVisible();
    await expect(page.getByTestId('user-greeting')).toBeVisible();
    await expect(page.getByTestId('logout-button')).toBeVisible();
  });

  test('should log out successfully and redirect to login page', async ({ page }) => {
    const logoutButton = page.getByTestId('logout-button');
    await logoutButton.click();

    // Verify redirected to login
    await expect(page).toHaveURL(/.*\/login/);
    await expect(page.getByTestId('login-page')).toBeVisible();

    // Verify visiting dashboard redirects back to login page
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/.*\/login/);
  });
});
