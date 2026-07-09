'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Task, TaskStatus } from '@/lib/types';
import { Button } from '@/components/Button/Button';
import { TaskCard } from '@/components/TaskCard/TaskCard';
import { TaskFilter } from '@/components/TaskFilter/TaskFilter';
import styles from './tasks.module.css';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TaskStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTasks() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.set('search', search);
        if (status !== 'all') queryParams.set('status', status);

        const response = await fetch(`/api/tasks?${queryParams.toString()}`);
        if (response.ok) {
          const result = await response.json();
          setTasks(result.data || []);
        }
      } catch (error) {
        console.error('Failed to fetch tasks:', error);
      } finally {
        setLoading(false);
      }
    }

    // Debounce search slightly
    const delayDebounceFn = setTimeout(() => {
      fetchTasks();
    }, 150);

    return () => clearTimeout(delayDebounceFn);
  }, [search, status]);

  return (
    <div className={styles.container} data-testid="task-list-page">
      <div className={styles.header}>
        <h2 className={styles.title}>All Tasks</h2>
        <Link href="/tasks/new" data-testid="create-task-link">
          <Button variant="primary">
            + New Task
          </Button>
        </Link>
      </div>

      <TaskFilter
        currentSearch={search}
        currentStatus={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <div className="pulse" style={{ color: 'var(--color-text-secondary)' }}>
            Loading tasks...
          </div>
        </div>
      ) : tasks.length === 0 ? (
        <div className={styles.emptyState} data-testid="task-list-empty">
          <span style={{ fontSize: '3rem' }}>🔍</span>
          <p className={styles.emptyText}>
            {search || status !== 'all' 
              ? "We couldn't find any tasks matching your filters. Try resetting them!"
              : "You don't have any tasks yet. Create a new task to get started!"
            }
          </p>
          {(search || status !== 'all') && (
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => {
                setSearch('');
                setStatus('all');
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      ) : (
        <div className={styles.listGrid}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}
