import { expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class TaskListPage extends BasePage {
  readonly taskListContainer = this.getByTestId('task-list-page');
  readonly searchInput = this.getByTestId('search-input');
  readonly filterAll = this.getByTestId('filter-status-all');
  readonly filterPending = this.getByTestId('filter-status-pending');
  readonly filterCompleted = this.getByTestId('filter-status-completed');
  readonly emptyState = this.getByTestId('task-list-empty');
  readonly createTaskLink = this.getByTestId('create-task-link');

  async goto() {
    await this.navigateTo('/tasks');
  }

  async searchTasks(query: string) {
    await this.searchInput.fill(query);
    // Give it a tiny bit of time for debounced input to execute search
    await this.page.waitForTimeout(300);
  }

  async filterByStatus(status: 'all' | 'pending' | 'completed') {
    if (status === 'all') {
      await this.filterAll.click();
    } else if (status === 'pending') {
      await this.filterPending.click();
    } else if (status === 'completed') {
      await this.filterCompleted.click();
    }
  }

  getTaskCardLocator(id: string): Locator {
    return this.getByTestId(`task-card-${id}`);
  }

  async getTaskCardCount(): Promise<number> {
    return this.page.locator('[data-testid^="task-card-"]').count();
  }

  async clickTaskCard(id: string) {
    await this.getTaskCardLocator(id).click();
  }

  async expectEmptyState() {
    await expect(this.emptyState).toBeVisible();
  }

  async expectTaskVisible(id: string, visible = true) {
    const locator = this.getTaskCardLocator(id);
    if (visible) {
      await expect(locator).toBeVisible();
    } else {
      await expect(locator).not.toBeVisible();
    }
  }
}
