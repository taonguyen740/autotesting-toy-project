import { test, expect } from '../../fixtures/base.fixture';

test.describe('Login Flow', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('should display the login page correctly', async ({ loginPage }) => {
    await loginPage.expectOnLoginPage();
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('should log in successfully with valid credentials', async ({ loginPage, dashboardPage }) => {
    await loginPage.login('admin', 'password123');
    await dashboardPage.expectOnDashboard();
  });

  test('should fail to log in with incorrect password', async ({ loginPage }) => {
    await loginPage.login('admin', 'wrongpassword');
    await loginPage.expectErrorVisible('Invalid username or password');
  });

  test('should fail to log in with incorrect username', async ({ loginPage }) => {
    await loginPage.login('wronguser', 'password123');
    await loginPage.expectErrorVisible('Invalid username or password');
  });

  test('should show validation error for empty fields', async ({ loginPage }) => {
    await loginPage.login('', '');
    await loginPage.expectErrorVisible('Please fill in all fields');
  });
  
  test('should show validation error for empty password', async ({ loginPage }) => {
    await loginPage.login('admin', '');
    await loginPage.expectErrorVisible('Please fill in all fields');
  });
});
