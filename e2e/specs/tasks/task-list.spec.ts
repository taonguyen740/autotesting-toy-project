import { test, expect } from '../../fixtures/auth.fixture';
import { TaskBuilder } from '../../helpers/test-data';
import { createTaskViaAPI, resetStoreViaAPI } from '../../helpers/api-helpers';
import { TaskListPage } from '../../pages/TaskListPage';

test.describe('Task List Filtering and Searching', () => {
  let taskListPage: TaskListPage;

  test.beforeEach(async ({ page }) => {
    await resetStoreViaAPI(page);
    taskListPage = new TaskListPage(page);
    await taskListPage.goto();
  });

  test('should display task list page correctly', async () => {
    await expect(taskListPage.taskListContainer).toBeVisible();
    await expect(taskListPage.searchInput).toBeVisible();
    await expect(taskListPage.filterAll).toBeVisible();
  });

  test('should search tasks by title', async ({ page }) => {
    const uniqueTitle = `UniqueSearchTask-${Date.now()}`;
    const taskData = new TaskBuilder().withTitle(uniqueTitle).build();
    const createdTask = await createTaskViaAPI(page, taskData);

    await taskListPage.goto();
    await taskListPage.searchTasks(uniqueTitle);

    // Verify search matches
    await taskListPage.expectTaskVisible(createdTask.id, true);
    
    // Verify non-matching are hidden
    await taskListPage.searchTasks('NonExistentTaskTitlePatternThatWillNotMatch');
    await taskListPage.expectEmptyState();
  });

  test('should filter tasks by status', async ({ page }) => {
    // Note: in-memory store already has preseeded tasks. Let's check status filter buttons.
    await taskListPage.filterByStatus('completed');
    
    // Wait for all pending badges to disappear and ensure completed tasks are visible
    await expect(page.locator('span:has-text("pending")')).toHaveCount(0);
    await expect(page.locator('span:has-text("completed")').first()).toBeVisible();

    await taskListPage.filterByStatus('pending');
    
    // Wait for all completed badges to disappear and ensure pending tasks are visible
    await expect(page.locator('span:has-text("completed")')).toHaveCount(0);
    await expect(page.locator('span:has-text("pending")').first()).toBeVisible();
  });

  test('should navigate to task detail page on task card click', async ({ page }) => {
    const taskData = new TaskBuilder().withTitle('Task to Click Detail').build();
    const createdTask = await createTaskViaAPI(page, taskData);

    await taskListPage.goto();
    await taskListPage.clickTaskCard(createdTask.id);
    await expect(page).toHaveURL(new RegExp(`.*\\/tasks\\/${createdTask.id}`));
  });
});
