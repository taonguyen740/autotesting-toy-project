import { test, expect } from '../../fixtures/auth.fixture';
import { TaskBuilder } from '../../helpers/test-data';
import { createTaskViaAPI } from '../../helpers/api-helpers';
import { TaskDetailPage } from '../../pages/TaskDetailPage';

test.describe('Task Status Toggling', () => {
  let taskDetailPage: TaskDetailPage;

  test.beforeEach(async ({ page }) => {
    taskDetailPage = new TaskDetailPage(page);
  });

  test('should toggle task status from pending to completed', async ({ page }) => {
    const taskData = new TaskBuilder()
      .withTitle('Task to Complete')
      .build();

    const createdTask = await createTaskViaAPI(page, taskData);

    await taskDetailPage.goto(createdTask.id);
    
    // Verify initial status is pending
    await expect(taskDetailPage.taskStatus).toHaveText('pending');

    // Click toggle status
    await taskDetailPage.toggleStatus();

    // Verify status updated to completed
    await expect(taskDetailPage.taskStatus).toHaveText('completed');
  });

  test('should toggle task status from completed to pending', async ({ page }) => {
    const taskData = new TaskBuilder()
      .withTitle('Task to Uncomplete')
      .build();

    const createdTask = await createTaskViaAPI(page, taskData);

    await taskDetailPage.goto(createdTask.id);
    
    // Toggle once -> Completed
    await taskDetailPage.toggleStatus();
    await expect(taskDetailPage.taskStatus).toHaveText('completed');

    // Toggle twice -> Pending
    await taskDetailPage.toggleStatus();
    await expect(taskDetailPage.taskStatus).toHaveText('pending');
  });
});
