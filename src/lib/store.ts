import { v4 as uuidv4 } from 'uuid';
import { Task, CreateTaskInput, UpdateTaskInput, TaskStatus } from './types';

// Pre-seeded tasks for testing
let tasks: Task[] = [
  {
    id: 'task-1',
    title: 'Verify Login Flow',
    description: 'Create automated E2E tests for the login/logout functionality using Playwright.',
    priority: 'high',
    status: 'completed',
    dueDate: getRelativeDate(-2), // Overdue but completed
    createdAt: getRelativeDate(-5),
    updatedAt: getRelativeDate(-2),
  },
  {
    id: 'task-2',
    title: 'Configure CI Pipeline',
    description: 'Set up GitHub Actions to run tests automatically on every pull request.',
    priority: 'high',
    status: 'pending',
    dueDate: getRelativeDate(-1), // Overdue and pending
    createdAt: getRelativeDate(-4),
    updatedAt: getRelativeDate(-4),
  },
  {
    id: 'task-3',
    title: 'Implement Task Filtering',
    description: 'Add filters for status (pending, completed) and search input by task title.',
    priority: 'medium',
    status: 'pending',
    dueDate: getRelativeDate(2), // Future and pending
    createdAt: getRelativeDate(-3),
    updatedAt: getRelativeDate(-3),
  },
  {
    id: 'task-4',
    title: 'Refactor POM Classes',
    description: 'Clean up locators and actions in Playwright Page Object Model files.',
    priority: 'low',
    status: 'pending',
    dueDate: getRelativeDate(5), // Future and pending
    createdAt: getRelativeDate(-1),
    updatedAt: getRelativeDate(-1),
  },
  {
    id: 'task-5',
    title: 'Add Visual Tests',
    description: 'Integrate visual comparison screenshot tests for dashboard page.',
    priority: 'low',
    status: 'completed',
    dueDate: getRelativeDate(10), // Future and completed
    createdAt: getRelativeDate(-1),
    updatedAt: getRelativeDate(-1),
  },
];

function getRelativeDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
}

export function getAllTasks(): Task[] {
  return tasks;
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find(t => t.id === id);
}

export function createTask(input: CreateTaskInput): Task {
  const newTask: Task = {
    id: uuidv4(),
    title: input.title,
    description: input.description || '',
    priority: input.priority || 'medium',
    status: 'pending',
    dueDate: input.dueDate || getRelativeDate(7),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  tasks.push(newTask);
  return newTask;
}

export function updateTask(id: string, input: UpdateTaskInput): Task | undefined {
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return undefined;

  const updatedTask = {
    ...tasks[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };

  tasks[index] = updatedTask;
  return updatedTask;
}

export function deleteTask(id: string): boolean {
  const initialLength = tasks.length;
  tasks = tasks.filter(t => t.id !== id);
  return tasks.length < initialLength;
}

export function searchTasks(query?: string, status?: TaskStatus): Task[] {
  return tasks.filter(task => {
    const matchesStatus = !status || task.status === status;
    const matchesQuery = !query || 
      task.title.toLowerCase().includes(query.toLowerCase()) || 
      task.description.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesQuery;
  });
}

export function getTaskStats() {
  const today = new Date().toISOString().split('T')[0];
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = tasks.filter(t => t.status === 'pending').length;
  const overdue = tasks.filter(t => t.status === 'pending' && t.dueDate < today).length;

  return { total, completed, pending, overdue };
}

// Reset store to initial seed state (useful for test isolation if needed)
export function resetStore(): void {
  tasks = [
    {
      id: 'task-1',
      title: 'Verify Login Flow',
      description: 'Create automated E2E tests for the login/logout functionality using Playwright.',
      priority: 'high',
      status: 'completed',
      dueDate: getRelativeDate(-2),
      createdAt: getRelativeDate(-5),
      updatedAt: getRelativeDate(-2),
    },
    {
      id: 'task-2',
      title: 'Configure CI Pipeline',
      description: 'Set up GitHub Actions to run tests automatically on every pull request.',
      priority: 'high',
      status: 'pending',
      dueDate: getRelativeDate(-1),
      createdAt: getRelativeDate(-4),
      updatedAt: getRelativeDate(-4),
    },
    {
      id: 'task-3',
      title: 'Implement Task Filtering',
      description: 'Add filters for status (pending, completed) and search input by task title.',
      priority: 'medium',
      status: 'pending',
      dueDate: getRelativeDate(2),
      createdAt: getRelativeDate(-3),
      updatedAt: getRelativeDate(-3),
    },
    {
      id: 'task-4',
      title: 'Refactor POM Classes',
      description: 'Clean up locators and actions in Playwright Page Object Model files.',
      priority: 'low',
      status: 'pending',
      dueDate: getRelativeDate(5),
      createdAt: getRelativeDate(-1),
      updatedAt: getRelativeDate(-1),
    },
    {
      id: 'task-5',
      title: 'Add Visual Tests',
      description: 'Integrate visual comparison screenshot tests for dashboard page.',
      priority: 'low',
      status: 'completed',
      dueDate: getRelativeDate(10),
      createdAt: getRelativeDate(-1),
      updatedAt: getRelativeDate(-1),
    },
  ];
}
