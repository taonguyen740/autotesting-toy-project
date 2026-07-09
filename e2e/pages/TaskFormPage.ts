import { expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { Priority } from '@/lib/types';

export class TaskFormPage extends BasePage {
  readonly taskForm = this.getByTestId('task-form');
  readonly titleInput = this.getByTestId('title-input');
  readonly descriptionInput = this.getByTestId('description-input');
  readonly prioritySelect = this.getByTestId('priority-select');
  readonly dueDateInput = this.getByTestId('due-date-input');
  readonly submitButton = this.getByTestId('submit-button');
  readonly cancelButton = this.getByTestId('cancel-button');
  readonly titleError = this.getByTestId('title-input-error');
  readonly formSuccess = this.getByTestId('form-success');
  readonly formError = this.getByTestId('form-error');

  async gotoNew() {
    await this.navigateTo('/tasks/new');
  }

  async gotoEdit(id: string) {
    await this.navigateTo(`/tasks/${id}/edit`);
  }

  async fillForm(data: { title?: string; description?: string; priority?: Priority; dueDate?: string }) {
    if (data.title !== undefined) {
      await this.titleInput.fill(data.title);
    }
    if (data.description !== undefined) {
      await this.descriptionInput.fill(data.description);
    }
    if (data.priority !== undefined) {
      await this.prioritySelect.selectOption(data.priority);
    }
    if (data.dueDate !== undefined) {
      await this.dueDateInput.fill(data.dueDate);
    }
  }

  async submit() {
    await this.submitButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  async expectTitleError(message?: string) {
    await expect(this.titleError).toBeVisible();
    if (message) {
      await expect(this.titleError).toHaveText(message);
    }
  }

  async expectFormSuccess(message?: string) {
    await expect(this.formSuccess).toBeVisible();
    if (message) {
      await expect(this.formSuccess).toHaveText(message);
    }
  }

  async expectFormError(message?: string) {
    await expect(this.formError).toBeVisible();
    if (message) {
      await expect(this.formError).toHaveText(message);
    }
  }
}
