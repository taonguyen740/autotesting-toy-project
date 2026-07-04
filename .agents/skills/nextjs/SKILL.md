---
name: nextjs-app-router
description: Guide for Next.js App Router development patterns and conventions used in the TaskFlow project
---

# Next.js App Router — TaskFlow Project

This skill covers the Next.js App Router patterns, conventions, and architecture used in the TaskFlow project.

> **Important**: This project may use a newer version of Next.js than your training data. Always check `node_modules/next/dist/docs/` for the latest API documentation before writing code. Heed deprecation notices.

---

## Table of Contents

1. [App Router File Conventions](#app-router-file-conventions)
2. [Server vs Client Components](#server-vs-client-components)
3. [API Route Patterns](#api-route-patterns)
4. [Middleware for Authentication](#middleware-for-authentication)
5. [CSS Modules with Next.js](#css-modules-with-nextjs)
6. [Authentication with NextAuth.js v5](#authentication-with-nextauthjs-v5)
7. [Environment Variables & Configuration](#environment-variables--configuration)

---

## App Router File Conventions

The App Router uses a file-system based routing convention. Each directory in `src/app/` represents a route segment.

### Special Files

| File              | Purpose                                | Rendering     |
| ----------------- | -------------------------------------- | ------------- |
| `page.tsx`        | UI for a route — makes the route publicly accessible | Server        |
| `layout.tsx`      | Shared UI wrapping pages and child layouts | Server        |
| `loading.tsx`     | Loading UI shown while a route segment loads | Server        |
| `error.tsx`       | Error UI for a route segment            | **Client**    |
| `not-found.tsx`   | UI shown for 404 errors                 | Server        |
| `route.ts`        | API endpoint (no UI)                    | Server        |
| `template.tsx`    | Re-rendered layout (no state preservation) | Server        |
| `default.tsx`     | Fallback for parallel routes            | Server        |

### Route Structure for TaskFlow

```
src/app/
├── layout.tsx              # Root layout (html, body, providers)
├── page.tsx                # Home page → redirects to /login or /dashboard
├── globals.css             # Global styles (imported in root layout)
├── login/
│   └── page.tsx            # Login page
├── dashboard/
│   ├── layout.tsx          # Dashboard layout (nav bar, sidebar)
│   └── page.tsx            # Task list view
└── api/
    ├── auth/
    │   └── [...nextauth]/
    │       └── route.ts    # NextAuth catch-all route handler
    └── tasks/
        ├── route.ts        # GET /api/tasks, POST /api/tasks
        └── [id]/
            └── route.ts    # GET, PUT, DELETE /api/tasks/:id
```

### Route Groups (Optional)

Use `(groupName)` directories to organize routes without affecting the URL:

```
src/app/
├── (auth)/
│   └── login/
│       └── page.tsx        # URL: /login (not /auth/login)
└── (dashboard)/
    └── dashboard/
        └── page.tsx        # URL: /dashboard
```

---

## Server vs Client Components

### Default: Server Components

In the App Router, **all components are Server Components by default**. This means they:

- Render on the server
- Can directly `await` async operations (database reads, API calls)
- Cannot use React hooks (`useState`, `useEffect`, etc.)
- Cannot use browser APIs (`window`, `document`, etc.)
- Cannot use event handlers (`onClick`, `onChange`, etc.)

```tsx
// src/app/dashboard/page.tsx — Server Component (default)
import { getTasks } from '@/lib/store';

export default async function DashboardPage() {
  const tasks = getTasks(); // Direct data access — no API call needed

  return (
    <main data-testid="dashboard-page">
      <h1>Your Tasks</h1>
      <TaskList tasks={tasks} />
    </main>
  );
}
```

### Client Components (`'use client'`)

Add the `'use client'` directive at the **top of the file** to make a component a Client Component:

```tsx
// src/components/TaskCard/TaskCard.tsx — Client Component
'use client';

import { useState } from 'react';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  id: string;
  title: string;
  completed: boolean;
  onToggle: (id: string) => void;
}

export function TaskCard({ id, title, completed, onToggle }: TaskCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    await onToggle(id);
    setIsLoading(false);
  };

  return (
    <div className={styles.taskCard} data-testid={`task-card-${id}`}>
      <input
        type="checkbox"
        checked={completed}
        onChange={handleToggle}
        disabled={isLoading}
        data-testid={`task-checkbox-${id}`}
      />
      <span className={completed ? styles.completed : ''}>
        {title}
      </span>
    </div>
  );
}
```

### When to Use Client Components

Use `'use client'` **only when you need**:

- React hooks (`useState`, `useEffect`, `useContext`, etc.)
- Event handlers (`onClick`, `onChange`, `onSubmit`, etc.)
- Browser APIs (`window`, `localStorage`, etc.)
- Third-party libraries that require browser context

### Composition Pattern

Keep Client Components as small and as low in the tree as possible:

```tsx
// ✅ Good — Server Component wraps a small Client Component
// src/app/dashboard/page.tsx (Server)
import { getTasks } from '@/lib/store';
import { TaskList } from '@/components/TaskList/TaskList'; // Client

export default async function DashboardPage() {
  const tasks = getTasks();
  return <TaskList initialTasks={tasks} />;
}

// ❌ Bad — making the entire page a Client Component
'use client'; // Don't do this for pages unless absolutely necessary
```

---

## API Route Patterns

API routes use the `route.ts` file convention and export named functions for each HTTP method.

### Basic CRUD Example

```ts
// src/app/api/tasks/route.ts
import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { getTasks, addTask } from '@/lib/store';

// GET /api/tasks — list all tasks
export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tasks = getTasks();
    return Response.json({ data: tasks }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/tasks — create a new task
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validation
    if (!body.title || typeof body.title !== 'string') {
      return Response.json(
        { error: 'Title is required and must be a string' },
        { status: 400 }
      );
    }

    const newTask = addTask({
      title: body.title.trim(),
      description: body.description?.trim() ?? '',
      completed: false,
    });

    return Response.json({ data: newTask }, { status: 201 });
  } catch (error) {
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### Dynamic Route Parameters

```ts
// src/app/api/tasks/[id]/route.ts
import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { getTask, updateTask, deleteTask } from '@/lib/store';

// GET /api/tasks/:id
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const task = getTask(id);
    if (!task) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    return Response.json({ data: task }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/tasks/:id
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const updated = updateTask(id, body);

    if (!updated) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    return Response.json({ data: updated }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/tasks/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const deleted = deleteTask(id);

    if (!deleted) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    return Response.json({ data: { success: true } }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### Key Rules for API Routes

1. **Always check authentication** via `auth()` at the start of every handler.
2. **Always validate input** before processing.
3. **Always wrap in try/catch** and return `500` for unexpected errors.
4. **Use the standard response shape**: `{ data: T }` for success, `{ error: string }` for errors.
5. **Route params are a `Promise`** — always `await params` before accessing properties.

---

## Middleware for Authentication

Use Next.js middleware to protect routes at the edge:

```ts
// src/middleware.ts
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isOnLoginPage = req.nextUrl.pathname === '/login';
  const isApiAuthRoute = req.nextUrl.pathname.startsWith('/api/auth');

  // Allow auth API routes to pass through
  if (isApiAuthRoute) {
    return NextResponse.next();
  }

  // Redirect unauthenticated users to login
  if (!isLoggedIn && !isOnLoginPage) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  // Redirect authenticated users away from login
  if (isLoggedIn && isOnLoginPage) {
    return NextResponse.redirect(new URL('/dashboard', req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Match all routes except static files and Next.js internals
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

---

## CSS Modules with Next.js

### File Setup

```
src/components/TaskCard/
├── TaskCard.tsx
└── TaskCard.module.css
```

### Writing CSS Modules

```css
/* TaskCard.module.css */
.taskCard {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border: 1px solid var(--border-color, #e2e8f0);
  border-radius: 8px;
  transition: box-shadow 0.2s ease;
}

.taskCard:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.completed {
  text-decoration: line-through;
  opacity: 0.6;
}

.deleteButton {
  margin-left: auto;
  color: var(--danger-color, #e53e3e);
  cursor: pointer;
}
```

### Using CSS Modules in Components

```tsx
import styles from './TaskCard.module.css';

// Single class
<div className={styles.taskCard}>

// Conditional classes
<span className={completed ? styles.completed : ''}>

// Multiple classes
<div className={`${styles.taskCard} ${styles.highlighted}`}>
```

### CSS Module Rules

1. **Class names use camelCase** in both CSS and TypeScript.
2. **One CSS Module per component** — co-located next to the component file.
3. **No global styles in modules** — use `src/styles/globals.css` for global styles.
4. **Use CSS custom properties** (variables) for theming.
5. **Never use `:global()` in modules** unless wrapping a third-party class.

---

## Authentication with NextAuth.js v5

### Configuration

```ts
// src/lib/auth.ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

export const {
  handlers,
  signIn,
  signOut,
  auth,
} = NextAuth({
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Hardcoded credentials for learning purposes
        if (
          credentials?.username === 'admin' &&
          credentials?.password === 'password123'
        ) {
          return {
            id: '1',
            name: 'Admin',
            email: 'admin@taskflow.local',
          };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
});
```

### Route Handler

```ts
// src/app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/lib/auth';
export const { GET, POST } = handlers;
```

### Using Auth in Server Components

```tsx
// Server Component
import { auth } from '@/lib/auth';

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  return <h1>Welcome, {session.user.name}</h1>;
}
```

### Using Auth in Client Components

```tsx
'use client';

import { useSession, signOut } from 'next-auth/react';

export function UserMenu() {
  const { data: session } = useSession();

  return (
    <div data-testid="user-menu">
      <span>{session?.user?.name}</span>
      <button
        onClick={() => signOut()}
        data-testid="logout-button"
      >
        Log out
      </button>
    </div>
  );
}
```

### Auth Flow Summary

```
User visits /dashboard
       ↓
Middleware checks auth
       ↓
  ┌────────────┐
  │ Logged in? │
  └────┬───────┘
  No   │   Yes
  ↓    │    ↓
/login │  Render page
  ↓    │
User enters credentials
  ↓
POST /api/auth/callback/credentials
  ↓
authorize() validates credentials
  ↓
Session created → redirect to /dashboard
```

---

## Environment Variables & Configuration

### Required Environment Variables

Create a `.env.local` file (never commit this):

```env
# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-at-least-32-characters-long
```

### Accessing Environment Variables

```ts
// ✅ Server-side — available in API routes, Server Components, middleware
process.env.NEXTAUTH_SECRET

// ✅ Client-side — must be prefixed with NEXT_PUBLIC_
process.env.NEXT_PUBLIC_APP_NAME

// ❌ This will be undefined on the client
process.env.NEXTAUTH_SECRET // Only available server-side
```

### Key Configuration Files

| File                  | Purpose                                    |
| --------------------- | ------------------------------------------ |
| `next.config.ts`      | Next.js configuration                      |
| `tsconfig.json`       | TypeScript configuration (strict mode, path aliases) |
| `playwright.config.ts`| Playwright test configuration              |
| `.env.local`          | Local environment variables (not committed)|
| `eslint.config.mjs`   | ESLint configuration                       |

### `next.config.ts` Example

```ts
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Add configuration options as needed
};

export default nextConfig;
```

### Path Aliases (tsconfig.json)

The project uses `@/*` mapping to `src/*`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

This allows clean imports:

```ts
import { Task } from '@/lib/types';
import { TaskCard } from '@/components/TaskCard/TaskCard';
```
