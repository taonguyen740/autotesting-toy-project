import { test, expect } from '../../fixtures/auth.fixture';
import { DashboardPage } from '../../pages/DashboardPage';
import { resetStoreViaAPI } from '../../helpers/api-helpers';

test.describe('Dashboard Summary', () => {
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    await resetStoreViaAPI(page);
    dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
  });

  test('should display the dashboard layout correctly', async () => {
    await dashboardPage.expectOnDashboard();
    await expect(dashboardPage.statTotal).toBeVisible();
    await expect(dashboardPage.statCompleted).toBeVisible();
    await expect(dashboardPage.statPending).toBeVisible();
    await expect(dashboardPage.statOverdue).toBeVisible();
    await expect(dashboardPage.recentTasksList).toBeVisible();
  });

  test('should show correct pre-seeded task statistics', async () => {
    // Seed data: 5 tasks in total. 2 completed, 3 pending (1 overdue pending).
    // Let's verify stats values.
    const total = await dashboardPage.getStatValue('total');
    const completed = await dashboardPage.getStatValue('completed');
    const pending = await dashboardPage.getStatValue('pending');
    const overdue = await dashboardPage.getStatValue('overdue');

    expect(total).toBe(5);
    expect(completed).toBe(2);
    expect(pending).toBe(3);
    expect(overdue).toBe(1);
  });

  test('should navigate to task creation page when clicking quick create button', async ({ page }) => {
    await dashboardPage.clickCreateTask();
    await expect(page).toHaveURL(/.*\/tasks\/new/);
  });
});
