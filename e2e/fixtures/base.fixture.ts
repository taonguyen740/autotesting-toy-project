import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { TaskListPage } from '../pages/TaskListPage';
import { TaskFormPage } from '../pages/TaskFormPage';
import { TaskDetailPage } from '../pages/TaskDetailPage';

type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  taskListPage: TaskListPage;
  taskFormPage: TaskFormPage;
  taskDetailPage: TaskDetailPage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  taskListPage: async ({ page }, use) => {
    await use(new TaskListPage(page));
  },
  taskFormPage: async ({ page }, use) => {
    await use(new TaskFormPage(page));
  },
  taskDetailPage: async ({ page }, use) => {
    await use(new TaskDetailPage(page));
  },
});

export { expect } from '@playwright/test';
export type { Page } from '@playwright/test';
