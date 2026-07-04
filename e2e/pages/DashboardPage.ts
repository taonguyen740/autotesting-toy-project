import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly dashboardContainer = this.getByTestId('dashboard-page');
  readonly statTotal = this.getByTestId('stat-total');
  readonly statCompleted = this.getByTestId('stat-completed');
  readonly statPending = this.getByTestId('stat-pending');
  readonly statOverdue = this.getByTestId('stat-overdue');
  readonly recentTasksList = this.getByTestId('recent-tasks-list');
  readonly createTaskButton = this.getByTestId('create-task-button');

  async goto() {
    await this.navigateTo('/dashboard');
  }

  async getStatValue(stat: 'total' | 'completed' | 'pending' | 'overdue'): Promise<number> {
    let cardLocator;
    switch (stat) {
      case 'total':
        cardLocator = this.statTotal;
        break;
      case 'completed':
        cardLocator = this.statCompleted;
        break;
      case 'pending':
        cardLocator = this.statPending;
        break;
      case 'overdue':
        cardLocator = this.statOverdue;
        break;
    }
    const text = await cardLocator.locator('span').last().textContent();
    return Number(text || '0');
  }

  async clickCreateTask() {
    await this.createTaskButton.click();
  }

  async expectOnDashboard() {
    await expect(this.dashboardContainer).toBeVisible();
    await expect(this.page).toHaveURL(/.*\/dashboard/);
  }
}
