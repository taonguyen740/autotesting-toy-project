import { Page } from '@playwright/test';
import { TestTaskData } from './test-data';
import { Task } from '@/lib/types';

export async function createTaskViaAPI(page: Page, taskData: TestTaskData): Promise<Task> {
  return page.evaluate(async (data) => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(`Failed to create task via API: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data;
  }, taskData);
}

export async function deleteTaskViaAPI(page: Page, taskId: string): Promise<void> {
  await page.evaluate(async (id) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      throw new Error(`Failed to delete task via API: ${res.statusText}`);
    }
  }, taskId);
}

export async function getAllTasksViaAPI(page: Page): Promise<Task[]> {
  return page.evaluate(async () => {
    const res = await fetch('/api/tasks');
    if (!res.ok) {
      throw new Error(`Failed to fetch tasks via API: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data;
  });
}

export async function resetStoreViaAPI(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const res = await fetch('/api/tasks/reset', {
      method: 'POST',
    });
    if (!res.ok) {
      throw new Error(`Failed to reset store: ${res.statusText}`);
    }
  });
}
