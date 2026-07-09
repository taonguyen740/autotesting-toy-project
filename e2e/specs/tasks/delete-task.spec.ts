import { test, expect } from '../../fixtures/auth.fixture';
import { TaskBuilder } from '../../helpers/test-data';
import { createTaskViaAPI } from '../../helpers/api-helpers';
import { TaskDetailPage } from '../../pages/TaskDetailPage';
import { TaskListPage } from '../../pages/TaskListPage';

test.describe('Delete Task Flow', () => {
  let taskDetailPage: TaskDetailPage;
  let taskListPage: TaskListPage;

  test.beforeEach(async ({ page }) => {
    taskDetailPage = new TaskDetailPage(page);
    taskListPage = new TaskListPage(page);
  });

  test('should open delete confirmation modal and allow cancelling', async ({ page }) => {
    const taskData = new TaskBuilder().withTitle('Task to test Cancel Delete').build();
    const createdTask = await createTaskViaAPI(page, taskData);

    await taskDetailPage.goto(createdTask.id);
    await taskDetailPage.clickDelete();
    await taskDetailPage.expectDeleteModalVisible(true);

    await taskDetailPage.cancelDelete();
    await taskDetailPage.expectDeleteModalVisible(false);

    // Verify task is still present
    await expect(page.locator(`text=${taskData.title}`)).toBeVisible();
  });

  test('should delete task successfully after confirmation', async ({ page }) => {
    const taskData = new TaskBuilder().withTitle('Task to test Confirm Delete').build();
    const createdTask = await createTaskViaAPI(page, taskData);

    await taskDetailPage.goto(createdTask.id);
    await taskDetailPage.clickDelete();
    await taskDetailPage.confirmDelete();

    // Verify redirected back to tasks list page
    await expect(page).toHaveURL(/.*\/tasks/);
    
    // Verify task is deleted and no longer visible
    await taskListPage.searchTasks(taskData.title);
    await expect(page.locator(`text=${taskData.title}`)).not.toBeVisible();
  });
});
