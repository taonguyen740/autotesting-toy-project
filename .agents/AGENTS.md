<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# TaskFlow — Project-Scoped Agent Rules

These rules apply to all AI agents working on the TaskFlow codebase. Follow them without exception.

---

## File Organization

The project follows the Next.js App Router convention. Place files in the correct directories:

```
src/
├── app/                    # App Router pages, layouts, and API routes
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page (/)
│   ├── login/
│   │   └── page.tsx        # Login page (/login)
│   ├── dashboard/
│   │   ├── layout.tsx      # Dashboard layout (shared nav, etc.)
│   │   └── page.tsx        # Dashboard page (/dashboard)
│   └── api/
│       ├── auth/
│       │   └── [...nextauth]/
│       │       └── route.ts    # NextAuth route handler
│       └── tasks/
│           ├── route.ts        # GET all, POST new task
│           └── [id]/
│               └── route.ts    # GET, PUT, DELETE single task
├── components/             # Reusable UI components
│   ├── TaskCard/
│   │   ├── TaskCard.tsx
│   │   └── TaskCard.module.css
│   ├── TaskList/
│   │   ├── TaskList.tsx
│   │   └── TaskList.module.css
│   └── ...
├── lib/                    # Shared utilities and business logic
│   ├── auth.ts             # NextAuth configuration
│   ├── store.ts            # In-memory data store
│   └── types.ts            # Shared TypeScript types/interfaces
└── styles/                 # Global styles
    └── globals.css
```

### Rules

1. **Pages** go in `src/app/<route>/page.tsx`.
2. **Layouts** go in `src/app/<route>/layout.tsx`.
3. **API routes** go in `src/app/api/<resource>/route.ts`.
4. **Reusable components** go in `src/components/<ComponentName>/`.
5. **Utilities and shared logic** go in `src/lib/`.
6. **Global styles** go in `src/styles/`.
7. **E2E tests** go in `e2e/` at the project root — never inside `src/`.

---

## Naming Conventions

| Item                | Convention            | Example                          |
| ------------------- | --------------------- | -------------------------------- |
| Components          | PascalCase            | `TaskCard`, `LoginForm`          |
| Component files     | Match component name  | `TaskCard.tsx`                   |
| CSS Modules         | `<Name>.module.css`   | `TaskCard.module.css`            |
| CSS class names     | camelCase             | `.taskCard`, `.isActive`         |
| Page files          | `page.tsx`            | `src/app/login/page.tsx`         |
| Layout files        | `layout.tsx`          | `src/app/dashboard/layout.tsx`   |
| API route files     | `route.ts`            | `src/app/api/tasks/route.ts`     |
| Types/interfaces    | PascalCase            | `Task`, `CreateTaskRequest`      |
| Utility functions   | camelCase             | `getTasks()`, `formatDate()`     |
| Test files          | `*.spec.ts`           | `login.spec.ts`                  |
| Page Objects        | PascalCase            | `LoginPage.ts`, `TasksPage.ts`  |
| Test fixtures       | camelCase             | `auth.fixture.ts`               |

---

## Import Alias

The project uses the `@/*` path alias mapped to `src/*`:

```ts
// ✅ Correct
import { TaskCard } from '@/components/TaskCard/TaskCard';
import { getTasks } from '@/lib/store';
import type { Task } from '@/lib/types';

// ❌ Wrong — never use relative paths that escape src/
import { TaskCard } from '../../../components/TaskCard/TaskCard';
```

---

## `data-testid` Requirements

**Every new page and component must include `data-testid` attributes on interactive elements.**

### When Adding a New Page

- Add `data-testid` to all buttons, links, inputs, forms, and key content containers.
- Use **kebab-case** naming: `<section>-<element>[-<qualifier>]`.
- Dynamic IDs must include the entity identifier: `task-card-{id}`, `delete-task-button-{id}`.

### Checklist for New Components

- [ ] All `<button>` elements have a `data-testid`
- [ ] All `<input>` and `<textarea>` elements have a `data-testid`
- [ ] All `<a>` navigation links have a `data-testid`
- [ ] All list containers have a `data-testid`
- [ ] Error/status messages have a `data-testid`

---

## Testing Considerations

### When Adding New Features

Always consider what Playwright tests need to be created or updated:

1. **New page?** → Create a new Page Object in `e2e/pages/` and a new spec file.
2. **New interactive component?** → Ensure it has `data-testid` attributes and update relevant Page Objects.
3. **New API route?** → Add API helpers in `e2e/helpers/` and write tests that exercise success and error paths.
4. **Changed existing behavior?** → Check which existing tests might break and update them.

### Test Fixtures — Handle with Care

> ⚠️ **Never modify test fixtures without understanding ALL tests that use them.**

Fixtures (in `e2e/fixtures/`) are shared across many test files. Before changing a fixture:

1. Search for all imports/usages of the fixture.
2. Understand the impact of your change on every consuming test.
3. If in doubt, create a new fixture instead of modifying an existing one.

---

## API Route Patterns

### Standard Response Shape

```ts
// Success response
return Response.json({ data: result }, { status: 200 });

// Created response
return Response.json({ data: newItem }, { status: 201 });

// Error response
return Response.json({ error: 'Description of what went wrong' }, { status: 400 });
```

### Required Error Handling

Every API route must handle:

1. **Authentication** — Return `401` if the user is not authenticated.
2. **Validation** — Return `400` with a descriptive error for invalid input.
3. **Not Found** — Return `404` when a requested resource does not exist.
4. **Unexpected errors** — Wrap handler logic in try/catch and return `500`.

```ts
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // 1. Check auth
    const session = await auth();
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Validate & fetch
    const task = getTask(params.id);
    if (!task) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    // 3. Return data
    return Response.json({ data: task }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

---

## General Rules

1. **Never use `any`** — use `unknown` and narrow, or define a proper type.
2. **Never use inline styles** — always use CSS Modules.
3. **Never hardcode API URLs** — use relative paths (`/api/tasks`).
4. **Never skip error handling** in API routes.
5. **Never commit `.env.local`** — keep secrets out of version control.
6. **Always run `npm run build`** to check for TypeScript errors before considering work complete.
