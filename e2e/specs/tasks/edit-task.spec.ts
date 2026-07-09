import { test, expect } from '../../fixtures/auth.fixture';
import { TaskBuilder } from '../../helpers/test-data';
import { createTaskViaAPI } from '../../helpers/api-helpers';
import { TaskFormPage } from '../../pages/TaskFormPage';
import { TaskDetailPage } from '../../pages/TaskDetailPage';

test.describe('Edit Task Flow', () => {
  let taskFormPage: TaskFormPage;
  let taskDetailPage: TaskDetailPage;

  test.beforeEach(async ({ page }) => {
    taskFormPage = new TaskFormPage(page);
    taskDetailPage = new TaskDetailPage(page);
  });

  test('should pre-fill form fields on edit page', async ({ page }) => {
    const taskData = new TaskBuilder()
      .withTitle('Task for Pre-fill Check')
      .withDescription('Prefill test description')
      .withPriority('low')
      .build();

    const createdTask = await createTaskViaAPI(page, taskData);

    await taskFormPage.gotoEdit(createdTask.id);
    await expect(taskFormPage.titleInput).toHaveValue(taskData.title);
    await expect(taskFormPage.descriptionInput).toHaveValue(taskData.description);
    await expect(taskFormPage.prioritySelect).toHaveValue(taskData.priority);
  });

  test('should update task successfully', async ({ page }) => {
    const taskData = new TaskBuilder()
      .withTitle('Original Task Title')
      .withDescription('Original description')
      .withPriority('medium')
      .build();

    const createdTask = await createTaskViaAPI(page, taskData);

    await taskFormPage.gotoEdit(createdTask.id);
    await taskFormPage.fillForm({
      title: 'Updated Task Title',
      priority: 'high',
    });
    await taskFormPage.submit();

    // Verify redirected back to detail page and fields are updated
    await taskDetailPage.expectOnDetailPage();
    await expect(page.locator(`text=Updated Task Title`)).toBeVisible();
    await expect(page.locator(`text=Original Task Title`)).not.toBeVisible();
    
    await expect(taskDetailPage.taskPriority).toHaveText('high');
  });

  test('should cancel edit and return to task detail without changes', async ({ page }) => {
    const taskData = new TaskBuilder()
      .withTitle('Task to Cancel Edit')
      .build();

    const createdTask = await createTaskViaAPI(page, taskData);

    await taskFormPage.gotoEdit(createdTask.id);
    await taskFormPage.fillForm({ title: 'Modified But Cancelled' });
    await taskFormPage.cancel();

    // Should return to detail page and show original title
    await taskDetailPage.expectOnDetailPage();
    await expect(page.locator(`text=Task to Cancel Edit`)).toBeVisible();
    await expect(page.locator(`text=Modified But Cancelled`)).not.toBeVisible();
  });
});
