'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Task } from '@/lib/types';
import { TaskForm } from '@/components/TaskForm/TaskForm';
import styles from './taskEdit.module.css';

interface EditTaskPageProps {
  params: Promise<{ id: string }>;
}

export default function EditTaskPage({ params }: EditTaskPageProps) {
  const router = useRouter();
  const { id } = use(params);
  
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchTask() {
      try {
        const response = await fetch(`/api/tasks/${id}`);
        if (response.ok) {
          const result = await response.json();
          setTask(result.data);
        } else {
          setError('Task not found');
        }
      } catch (err) {
        console.error('Failed to fetch task details for editing:', err);
        setError('Failed to load task data');
      } finally {
        setLoading(false);
      }
    }

    fetchTask();
  }, [id]);

  const handleUpdateTask = async (data: { title: string; description: string; priority: string; dueDate: string }) => {
    const response = await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update task');
    }

    // Redirect to task detail page on success
    router.push(`/tasks/${id}`);
    router.refresh();
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <div className="pulse" style={{ color: 'var(--color-text-secondary)' }}>
            Loading task data for edit...
          </div>
        </div>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className={styles.container}>
        <Link href={`/tasks/${id}`} className={styles.backLink}>
          ← Back to Task Details
        </Link>
        <div className={styles.card} style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <span style={{ fontSize: '3rem' }}>🔍</span>
          <h3 style={{ marginTop: '1rem', color: 'var(--color-danger)' }}>{error || 'Task Not Found'}</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
            The task you are trying to edit does not exist or has been deleted.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Link href={`/tasks/${task.id}`} className={styles.backLink}>
        ← Cancel Edit
      </Link>
      <h2 className={styles.title}>Edit Task</h2>
      <div className={styles.card}>
        <TaskForm
          initialData={task}
          onSubmit={handleUpdateTask}
          submitLabel="Save Changes"
          cancelHref={`/tasks/${task.id}`}
        />
      </div>
    </div>
  );
}
