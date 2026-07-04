import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class TaskDetailPage extends BasePage {
  readonly taskDetailPageContainer = this.getByTestId('task-detail-page');
  readonly taskTitle = this.getByTestId('task-title');
  readonly taskDescription = this.getByTestId('task-description');
  readonly taskPriority = this.getByTestId('task-priority');
  readonly taskStatus = this.getByTestId('task-status');
  readonly taskDueDate = this.getByTestId('task-due-date');
  readonly editButton = this.getByTestId('edit-task-button');
  readonly deleteButton = this.getByTestId('delete-task-button');
  readonly toggleStatusButton = this.getByTestId('toggle-status-button');
  
  // Modal locators
  readonly deleteConfirmModal = this.getByTestId('delete-confirm-modal');
  readonly deleteConfirmButton = this.getByTestId('delete-confirm-button');
  readonly deleteCancelButton = this.getByTestId('delete-cancel-button');

  async goto(id: string) {
    await this.navigateTo(`/tasks/${id}`);
  }

  async getTaskTitle(): Promise<string> {
    return (await this.taskTitle.textContent()) || '';
  }

  async getTaskStatus(): Promise<string> {
    return (await this.taskStatus.textContent()) || '';
  }

  async clickEdit() {
    await this.editButton.click();
  }

  async clickDelete() {
    await this.deleteButton.click();
  }

  async confirmDelete() {
    await this.deleteConfirmButton.click();
  }

  async cancelDelete() {
    await this.deleteCancelButton.click();
  }

  async toggleStatus() {
    await this.toggleStatusButton.click();
  }

  async expectOnDetailPage() {
    await expect(this.taskDetailPageContainer).toBeVisible();
  }

  async expectDeleteModalVisible(visible = true) {
    if (visible) {
      await expect(this.deleteConfirmModal).toBeVisible();
    } else {
      await expect(this.deleteConfirmModal).not.toBeVisible();
    }
  }
}
