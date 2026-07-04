# TaskFlow — AI Coding Assistant Instructions

## Project Overview

TaskFlow is a **personal task management application** built primarily as a learning project for **automated end-to-end testing**. The app itself is intentionally simple so the focus remains on building comprehensive, maintainable Playwright tests alongside the application code.

---

## Tech Stack

| Layer          | Technology                          |
| -------------- | ----------------------------------- |
| Framework      | Next.js 15 (App Router)            |
| Language       | TypeScript (strict mode)           |
| Styling        | CSS Modules                        |
| Authentication | NextAuth.js v5 (Credentials)      |
| E2E Testing    | Playwright                         |
| Data Store     | In-memory (no database)            |

---

## Code Conventions

### TypeScript

- **Strict mode is enabled** — do not bypass with `any` unless absolutely necessary.
- Prefer `interface` over `type` for object shapes.
- Use explicit return types on exported functions and API handlers.

### Components

- Name components in **PascalCase** (e.g., `TaskCard`, `LoginForm`).
- File names must match the component name (e.g., `TaskCard.tsx`).
- Co-locate CSS Module files with their component (e.g., `TaskCard.module.css`).

### Styling

- Use **CSS Modules** exclusively — no Tailwind, no inline styles for layout.
- Class names inside modules use **camelCase** (e.g., `.taskCard`, `.deleteButton`).

### Test IDs (`data-testid`)

Every interactive or significant UI element **must** have a `data-testid` attribute.

- Use **kebab-case**, descriptive names.
- Static elements: `login-button`, `task-list`, `nav-bar`, `add-task-input`.
- Dynamic elements with IDs: `task-card-{id}`, `delete-button-{id}`, `edit-button-{id}`.
- Form fields: `email-input`, `password-input`, `task-title-input`.

### API Routes

- All API route handlers must return **proper HTTP status codes**:
  - `200` — success
  - `201` — resource created
  - `400` — bad request / validation error
  - `401` — unauthorized
  - `404` — not found
  - `500` — internal server error
- Return consistent JSON shapes: `{ data }` for success, `{ error: string }` for errors.
- Validate request bodies before processing.

---

## Testing Conventions

### Directory Structure

```
e2e/
├── fixtures/          # Auth & custom fixtures
├── pages/             # Page Object Model classes
├── helpers/           # API helpers, test data builders
├── tests/             # Test spec files
│   ├── auth/
│   ├── tasks/
│   └── ...
└── playwright.config.ts
```

### Rules

- E2E tests live in the `e2e/` directory.
- Follow the **Page Object Model (POM)** pattern — never use raw selectors in test files.
- Test files are named `*.spec.ts`.
- Use **test fixtures** for authentication (avoid logging in via the UI in every test).
- Use **API helpers** to create/clean up test data — do not rely on UI flows for setup.
- Tests must be independent and parallelizable.

### Test Naming

```ts
test.describe('Task Management', () => {
  test('should create a new task with valid input', async ({ taskPage }) => {
    // Arrange — Act — Assert
  });
});
```

---

## Commit Message Format

Follow **Conventional Commits**:

```
feat: add task editing functionality
fix: resolve login redirect loop
test: add e2e tests for task deletion
docs: update README with setup instructions
chore: upgrade Playwright to latest version
```

---

## Authentication

- **Provider**: NextAuth.js v5 Credentials Provider.
- **Hardcoded credentials** (for learning purposes):
  - Username: `admin`
  - Password: `password123`
- No registration flow — the single user is predefined.
- Protected routes redirect unauthenticated users to `/login`.

---

## Data Store

- All data is stored **in-memory** — there is no database.
- Data resets on every server restart.
- The store module lives in `src/lib/store.ts` (or similar).
- This is intentional — the focus of the project is testing, not persistence.
