'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { TaskForm } from '@/components/TaskForm/TaskForm';
import styles from './taskNew.module.css';

export default function NewTaskPage() {
  const router = useRouter();

  const handleCreateTask = async (data: { title: string; description: string; priority: string; dueDate: string }) => {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create task');
    }

    // Go back to tasks page on success
    router.push('/tasks');
    router.refresh();
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Create New Task</h2>
      <div className={styles.card}>
        <TaskForm 
          onSubmit={handleCreateTask} 
          submitLabel="Create Task" 
          cancelHref="/tasks" 
        />
      </div>
    </div>
  );
}
