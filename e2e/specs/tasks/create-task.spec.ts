import { test, expect } from '../../fixtures/auth.fixture';
import { TaskBuilder } from '../../helpers/test-data';
import { TaskFormPage } from '../../pages/TaskFormPage';
import { TaskListPage } from '../../pages/TaskListPage';

test.describe('Create Task Flow', () => {
  let taskFormPage: TaskFormPage;
  let taskListPage: TaskListPage;

  test.beforeEach(async ({ page }) => {
    taskFormPage = new TaskFormPage(page);
    taskListPage = new TaskListPage(page);
  });

  test('should navigate to create task page', async () => {
    await taskFormPage.gotoNew();
    await expect(taskFormPage.taskForm).toBeVisible();
  });

  test('should create a task with all fields filled', async ({ page }) => {
    const taskData = new TaskBuilder()
      .withTitle('Learn Playwright POM Pattern')
      .withDescription('Study fixtures, POM pattern, and page actions')
      .withPriority('high')
      .build();

    await taskFormPage.gotoNew();
    await taskFormPage.fillForm(taskData);
    await taskFormPage.submit();

    // Verify redirected back to tasks page and task card is visible
    await expect(page).toHaveURL(/.*\/tasks/);
    await expect(page.locator(`text=${taskData.title}`)).toBeVisible();
  });

  test('should show validation error for empty title', async () => {
    await taskFormPage.gotoNew();
    // Leave title empty and submit
    await taskFormPage.submit();
    await taskFormPage.expectTitleError('Title is required');
  });

  test('should show validation error for title less than 3 characters', async () => {
    await taskFormPage.gotoNew();
    await taskFormPage.fillForm({ title: 'Ab' });
    await taskFormPage.submit();
    await taskFormPage.expectTitleError('Title must be at least 3 characters long');
  });

  test('should navigate back to task list when clicking cancel', async ({ page }) => {
    await taskFormPage.gotoNew();
    await taskFormPage.cancel();
    await expect(page).toHaveURL(/.*\/tasks/);
  });
});
