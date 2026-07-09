import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput = this.getByTestId('username-input');
  readonly passwordInput = this.getByTestId('password-input');
  readonly loginButton = this.getByTestId('login-button');
  readonly errorMessage = this.getByTestId('error-message');
  readonly loginPageContainer = this.getByTestId('login-page');

  async goto() {
    await this.navigateTo('/login');
  }

  async login(username: string, password: string) {
    if (username !== undefined) {
      await this.usernameInput.fill(username);
    }
    if (password !== undefined) {
      await this.passwordInput.fill(password);
    }
    await this.loginButton.click();
  }

  async expectErrorVisible(message?: string) {
    await expect(this.errorMessage).toBeVisible();
    if (message) {
      await expect(this.errorMessage).toHaveText(message);
    }
  }

  async expectOnLoginPage() {
    await expect(this.loginPageContainer).toBeVisible();
    await expect(this.page).toHaveURL(/.*\/login/);
  }
}
