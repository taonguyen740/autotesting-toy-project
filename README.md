# TaskFlow

TaskFlow is a **personal task management application** designed to teach and demonstrate **automated end-to-end (E2E) testing** using [Playwright](https://playwright.dev/).

The application is intentionally simple to keep the focus on writing clean, modular, and maintainable automated tests using industry-standard design patterns.

---

## 🚀 Tech Stack

### Web Application
- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Styling**: Vanilla CSS Modules (custom dark theme, modern glassmorphism aesthetic)
- **Authentication**: [NextAuth.js v5](https://authjs.dev/) (Credentials Provider)
- **Data Store**: Transient In-memory store (data resets on server restart)

### Test Automation Suite
- **Framework**: [Playwright](https://playwright.dev/) (E2E testing)
- **Pattern**: Page Object Model (POM)
- **Fixtures**: Custom auth & base page fixtures
- **Isolation**: Custom REST API helpers for setup and teardown
- **CI/CD**: GitHub Actions (linting, typechecking, matrix browser testing)

---

## 🛠️ Project Structure

The project has a clear separation of concerns, separating application code, styles, configurations, and automated test scripts:

```text
autotesting-toy-project/
├── .github/workflows/      # CI/CD pipelines
│   ├── ci.yml              # Lint, Typecheck, Playwright tests
│   └── playwright.yml      # Playwright browser matrix run
├── .agents/                # Project instructions and rules for AI agents
├── e2e/                    # Playwright test suite
│   ├── fixtures/           # Shared fixtures (base pages & auto-login)
│   ├── helpers/            # API helpers, test-data builders
│   ├── pages/              # Page Object Model (POM) classes
│   └── specs/              # Test specifications (auth, dashboard, tasks)
├── src/                    # Next.js Application Source
│   ├── app/                # App Router pages and API routes
│   │   ├── api/            # CRUD API routes for tasks and authentication
│   │   └── (authenticated)/# Pages behind login (Dashboard, Tasks)
│   ├── components/         # Reusable UI component modules
│   ├── lib/                # Auth, types, and in-memory store
│   └── styles/             # Global CSS definitions
└── playwright.config.ts    # E2E test suite configurations
```

---

## 📋 Features

1. **Authentication Flow**:
   - Secure login and logout using credentials (`admin` / `password123`).
   - Protected routes using Next.js Middleware.
2. **Dashboard**:
   - High-level task statistics cards (Total, Completed, Pending, Overdue).
   - Recents view displaying the last 5 created tasks.
3. **Task Management (CRUD)**:
   - Create, read, update, and delete tasks.
   - Set task title, description, priority (low, medium, high), and due date.
   - Status toggle (pending vs. completed) with visual indicator badges.
   - Search tasks by title and filter by status.

---

## 🧪 E2E Test Suite Design

To implement robust, flake-free, and maintainable automated tests, this project demonstrates:

### 1. Page Object Model (POM)
All selectors, actions, and assertions for each page are encapsulated into corresponding classes under `e2e/pages/` (e.g., `LoginPage.ts`, `DashboardPage.ts`, `TaskListPage.ts`). Tests invoke methods on these objects instead of interacting directly with the DOM.

### 2. Auto-Login Fixture
Tests that require authentication use a custom `auth.fixture.ts` that runs login logic in the background before each test, saving time and keeping tests focused.

### 3. Test Isolation & Seed Data
To guarantee tests are independent, `e2e/helpers/api-helpers.ts` provides a `resetStoreViaAPI(page)` function. This function calls a special API route `/api/tasks/reset` in a `beforeEach` hook to seed the in-memory database with a clean, predictable state before running each spec.

### 4. Custom `data-testid` Attributes
All interactive elements are marked with unique kebab-case test IDs (e.g., `username-input`, `task-card-{id}`) to prevent test failures when styling or structure changes.

---

## 🚦 Getting Started

### Prerequisites
- Node.js 20+
- npm

### Installation
1. Clone the repository and navigate to the project directory:
   ```bash
   cd autotesting-toy-project
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application Locally
1. Start the development server:
   ```bash
   npm run dev
   ```
2. Open [http://localhost:3005](http://localhost:3005) in your browser.
3. Use the credentials below to log in:
   - **Username**: `admin`
   - **Password**: `password123`

### Running the Tests
To run the automated E2E tests:
1. Run all tests in headless mode (automatically spawns the dev server):
   ```bash
   npx playwright test
   ```
2. To run with Playwright UI mode:
   ```bash
   npx playwright test --ui
   ```
3. To view the HTML test report after running:
   ```bash
   npx playwright show-report
   ```

---

## ⛓️ CI/CD Integration

This project uses **GitHub Actions** workflows:
1. **CI (`ci.yml`)**: Runs on push and pull requests targeting `main`. It checks ESLint, type-checks the project, builds the Next.js production build, and runs the entire Playwright test suite.
2. **Playwright Tests (`playwright.yml`)**: Runs Playwright tests across multiple browsers (Chromium and Firefox) in a matrix job configuration, with caching for node modules and Playwright browsers.
