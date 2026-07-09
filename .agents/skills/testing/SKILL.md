---
name: playwright-testing
description: Guide for writing Playwright E2E tests using POM pattern, fixtures, and best practices for the TaskFlow project
---

# Playwright E2E Testing — TaskFlow Project

This skill covers everything needed to write, maintain, and run Playwright end-to-end tests for the TaskFlow application.

---

## Table of Contents

1. [Directory Structure](#directory-structure)
2. [Page Object Model (POM)](#page-object-model-pom)
3. [Fixture Pattern](#fixture-pattern)
4. [Test Data — Builder Pattern & API Helpers](#test-data--builder-pattern--api-helpers)
5. [Test Structure & Naming](#test-structure--naming)
6. [data-testid Conventions](#data-testid-conventions)
7. [Common Pitfalls & Flaky Test Prevention](#common-pitfalls--flaky-test-prevention)
8. [Running Tests](#running-tests)

---

## Directory Structure

```
e2e/
├── fixtures/
│   ├── auth.fixture.ts       # Authenticated test context
│   └── base.fixture.ts       # Base fixture extending Playwright's test
├── helpers/
│   ├── api.helper.ts         # API calls for test data setup/teardown
│   └── task.builder.ts       # Builder pattern for task objects
├── pages/
│   ├── LoginPage.ts          # Login page object
│   ├── TasksPage.ts          # Tasks/dashboard page object
│   └── BasePage.ts           # Shared page object base class (optional)
├── login.spec.ts
├── tasks.spec.ts
└── task-crud.spec.ts
```

---

## Page Object Model (POM)

Every page or significant UI section in the app gets its own Page Object class. Tests interact with the app **only** through Page Objects — never through raw selectors.

### Creating a Page Object

```ts
// e2e/pages/LoginPage.ts
import { type Page, type Locator, expect } from '@playwright/test';

export class LoginPage {
  // --- Locators ---
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByTestId('username-input');
    this.passwordInput = page.getByTestId('password-input');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error-message');
  }

  // --- Navigation ---
  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  // --- Actions ---
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  // --- Assertions ---
  async expectErrorMessage(text: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toHaveText(text);
  }

  async expectToBeOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
    await expect(this.loginButton).toBeVisible();
  }
}
```

### Locator Patterns

Use `data-testid` selectors via Playwright's `getByTestId()`:

```ts
// ✅ Preferred — stable, decoupled from UI text/structure
this.page.getByTestId('login-button');

// ✅ Also good for semantic elements
this.page.getByRole('button', { name: 'Log in' });

// ❌ Avoid — fragile, breaks on class/structure changes
this.page.locator('.btn-primary');
this.page.locator('#login > form > button:nth-child(3)');
```

### Action Methods

- One public method per user action (e.g., `login()`, `createTask()`, `deleteTask()`).
- Methods should be `async` and return `Promise<void>` (or a value if needed).
- Encapsulate multi-step interactions into a single method.

### Assertion Methods

- Prefix with `expect` (e.g., `expectErrorMessage()`, `expectTaskCount()`).
- Use Playwright's built-in `expect` with auto-retrying matchers (e.g., `toBeVisible()`, `toHaveText()`).
- Keep assertions in Page Objects for reuse; tests can also make inline assertions for one-off checks.

---

## Fixture Pattern

Fixtures provide reusable test setup. The most important fixture is the **auth fixture** that creates an authenticated browser context.

### How Auth Fixtures Work

```ts
// e2e/fixtures/auth.fixture.ts
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

// Extend the base test with an authenticated page
type AuthFixtures = {
  authenticatedPage: Page;
};

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // Arrange — log in before the test
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('admin', 'password123');

    // Wait for successful redirect
    await expect(page).toHaveURL(/\/dashboard/);

    // Provide the authenticated page to the test
    await use(page);

    // Teardown (if needed) runs after the test
  },
});

export { expect };
```

### Using Auth Fixtures in Tests

```ts
// e2e/tasks.spec.ts
import { test, expect } from './fixtures/auth.fixture';
import { TasksPage } from './pages/TasksPage';

test.describe('Task Management', () => {
  test('should display the task list', async ({ authenticatedPage }) => {
    const tasksPage = new TasksPage(authenticatedPage);
    await tasksPage.goto();
    await tasksPage.expectTaskListVisible();
  });
});
```

### Extending the Base Fixture

You can compose fixtures. For example, a fixture that creates test data on top of auth:

```ts
// e2e/fixtures/base.fixture.ts
import { test as authTest } from './auth.fixture';
import { ApiHelper } from '../helpers/api.helper';

type BaseFixtures = {
  apiHelper: ApiHelper;
};

export const test = authTest.extend<BaseFixtures>({
  apiHelper: async ({ authenticatedPage }, use) => {
    const helper = new ApiHelper(authenticatedPage);
    await use(helper);
  },
});

export { expect } from '@playwright/test';
```

---

## Test Data — Builder Pattern & API Helpers

### Builder Pattern

Use builders to create test objects with sensible defaults and easy overrides:

```ts
// e2e/helpers/task.builder.ts
import type { Task } from '@/lib/types';

export class TaskBuilder {
  private task: Partial<Task> = {
    title: 'Default Test Task',
    description: 'Created by test builder',
    completed: false,
  };

  withTitle(title: string): this {
    this.task.title = title;
    return this;
  }

  withDescription(description: string): this {
    this.task.description = description;
    return this;
  }

  asCompleted(): this {
    this.task.completed = true;
    return this;
  }

  build(): Partial<Task> {
    return { ...this.task };
  }
}
```

### API Helpers

Use direct API calls (not UI interactions) to create and tear down test data:

```ts
// e2e/helpers/api.helper.ts
import type { Page } from '@playwright/test';
import type { Task } from '@/lib/types';

export class ApiHelper {
  constructor(private readonly page: Page) {}

  async createTask(task: Partial<Task>): Promise<Task> {
    const response = await this.page.request.post('/api/tasks', {
      data: task,
    });
    const body = await response.json();
    return body.data;
  }

  async deleteTask(id: string): Promise<void> {
    await this.page.request.delete(`/api/tasks/${id}`);
  }

  async deleteAllTasks(): Promise<void> {
    const response = await this.page.request.get('/api/tasks');
    const { data: tasks } = await response.json();
    for (const task of tasks) {
      await this.deleteTask(task.id);
    }
  }
}
```

### Usage in Tests

```ts
test('should display a newly created task', async ({ authenticatedPage }) => {
  const api = new ApiHelper(authenticatedPage);
  const tasksPage = new TasksPage(authenticatedPage);

  // Arrange — create test data via API
  const task = await api.createTask(
    new TaskBuilder().withTitle('Buy groceries').build()
  );

  // Act — navigate to the tasks page
  await tasksPage.goto();

  // Assert
  await tasksPage.expectTaskVisible(task.id, 'Buy groceries');

  // Cleanup
  await api.deleteTask(task.id);
});
```

---

## Test Structure & Naming

### Structure: `describe` Blocks

Group tests by feature or page:

```ts
test.describe('Login Page', () => {
  test.describe('successful login', () => {
    test('should redirect to dashboard after valid login', async ({ page }) => {
      // ...
    });
  });

  test.describe('failed login', () => {
    test('should display error for invalid credentials', async ({ page }) => {
      // ...
    });

    test('should display error for empty username', async ({ page }) => {
      // ...
    });
  });
});
```

### Test Naming

- Use descriptive names starting with `should`:
  - ✅ `'should display error when login credentials are invalid'`
  - ✅ `'should mark task as completed when checkbox is clicked'`
  - ❌ `'test login'`
  - ❌ `'works'`

### Arrange → Act → Assert

Every test body should follow this structure:

```ts
test('should delete a task', async ({ authenticatedPage }) => {
  // Arrange — set up preconditions
  const api = new ApiHelper(authenticatedPage);
  const task = await api.createTask(new TaskBuilder().withTitle('To delete').build());
  const tasksPage = new TasksPage(authenticatedPage);
  await tasksPage.goto();

  // Act — perform the action under test
  await tasksPage.deleteTask(task.id);

  // Assert — verify the outcome
  await tasksPage.expectTaskNotVisible(task.id);
});
```

---

## data-testid Conventions

### Naming Rules

| Pattern                      | Example                        | When to Use                     |
| ---------------------------- | ------------------------------ | ------------------------------- |
| `<element>`                  | `login-button`                 | Unique, singleton elements      |
| `<section>-<element>`        | `task-title-input`             | Elements within a section       |
| `<element>-{id}`             | `task-card-{id}`               | Repeated items with unique IDs  |
| `<action>-<target>-{id}`     | `delete-task-button-{id}`      | Action buttons for specific items |

### How to Discover Test IDs

1. **Check the component source code** — look for `data-testid` props.
2. **Use Playwright Inspector** — run `npx playwright test --debug` and inspect elements.
3. **Check the Page Object** — locators in Page Objects reveal all available test IDs.

### Adding New Test IDs

When you add a new `data-testid`, also:

1. Add the corresponding locator to the relevant Page Object.
2. Add action/assertion methods if the element is interactive.
3. Update tests to use the new methods.

---

## Common Pitfalls & Flaky Test Prevention

### ❌ Avoid These Patterns

| Pitfall                            | Why It's Bad                                    | Fix                                           |
| ---------------------------------- | ----------------------------------------------- | --------------------------------------------- |
| `page.waitForTimeout(2000)`        | Arbitrary waits cause slow and flaky tests      | Use `expect(locator).toBeVisible()` or similar auto-waiting assertions |
| Hardcoded test data in DB          | Tests depend on state from other tests           | Use API helpers to create fresh data per test  |
| Testing via CSS selectors          | Selectors break on redesign                      | Use `data-testid` attributes                   |
| Shared mutable state between tests | Order-dependent tests                            | Each test creates and cleans up its own data   |
| Not awaiting Playwright actions    | Race conditions                                  | Always `await` every Playwright call            |
| Long test files with no grouping   | Hard to read and maintain                        | Use `test.describe()` blocks                    |

### ✅ Best Practices

1. **Use Playwright's auto-waiting** — assertions like `toBeVisible()`, `toHaveText()` automatically retry.
2. **Isolate tests** — each test should work independently, regardless of run order.
3. **Use `test.beforeEach` sparingly** — prefer fixtures for setup; use `beforeEach` only for simple navigation.
4. **Take screenshots on failure** — configure `playwright.config.ts` with `use: { screenshot: 'only-on-failure' }`.
5. **Use `test.slow()`** — for tests that intentionally take longer, mark them rather than adding timeouts.
6. **Retry on CI** — configure `retries: 2` for CI but `retries: 0` locally for fast feedback.

---

## Running Tests

### Locally

```bash
# Run all tests
npx playwright test

# Run a specific test file
npx playwright test e2e/login.spec.ts

# Run in headed mode (see the browser)
npx playwright test --headed

# Run in debug mode (step through with Playwright Inspector)
npx playwright test --debug

# Run with a specific project/browser
npx playwright test --project=chromium

# Show the HTML report after a test run
npx playwright show-report
```

### CI (GitHub Actions / similar)

- Tests run in **headless mode** by default.
- The dev server must be started before tests run — use Playwright's `webServer` config:

```ts
// playwright.config.ts
export default defineConfig({
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
});
```

### Debugging Failures

1. **Check the HTML report**: `npx playwright show-report`
2. **View traces**: Download the trace file and open with `npx playwright show-trace trace.zip`
3. **Run in debug mode**: `npx playwright test --debug <test-file>`
4. **Check screenshots**: Look in the `test-results/` directory for failure screenshots.
