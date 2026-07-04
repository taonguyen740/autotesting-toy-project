'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Task } from '@/lib/types';
import { Button } from '@/components/Button/Button';
import { TaskCard } from '@/components/TaskCard/TaskCard';
import styles from './dashboard.module.css';

interface DashboardStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ total: 0, completed: 0, pending: 0, overdue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const response = await fetch('/api/tasks');
        if (response.ok) {
          const result = await response.json();
          const fetchedTasks: Task[] = result.data || [];
          setTasks(fetchedTasks);

          // Compute stats
          const today = new Date().toISOString().split('T')[0];
          const total = fetchedTasks.length;
          const completed = fetchedTasks.filter(t => t.status === 'completed').length;
          const pending = fetchedTasks.filter(t => t.status === 'pending').length;
          const overdue = fetchedTasks.filter(t => t.status === 'pending' && t.dueDate < today).length;

          setStats({ total, completed, pending, overdue });
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const getRecentTasks = () => {
    // Return last 5 created tasks
    return [...tasks]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  };

  if (loading) {
    return (
      <div className={styles.container} data-testid="dashboard-page">
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <div className="pulse" style={{ color: 'var(--color-text-secondary)' }}>
            Loading dashboard data...
          </div>
        </div>
      </div>
    );
  }

  const recentTasks = getRecentTasks();

  return (
    <div className={styles.container} data-testid="dashboard-page">
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>
            Welcome back, {session?.user?.name || 'User'}! 👋
          </h2>
          <p className={styles.subtitle}>
            Here is a summary of your personal tasks.
          </p>
        </div>
        <Link href="/tasks/new" data-testid="create-task-button">
          <Button variant="primary">
            + New Task
          </Button>
        </Link>
      </div>

      <div className={styles.statsGrid}>
        <div className={[styles.statCard, styles.total].join(' ')} data-testid="stat-total">
          <div className={styles.statHeader}>
            <span className={styles.statTitle}>Total Tasks</span>
            <span className={styles.statIcon}>📋</span>
          </div>
          <span className={styles.statValue}>{stats.total}</span>
        </div>

        <div className={[styles.statCard, styles.completed].join(' ')} data-testid="stat-completed">
          <div className={styles.statHeader}>
            <span className={styles.statTitle}>Completed</span>
            <span className={styles.statIcon}>✅</span>
          </div>
          <span className={styles.statValue}>{stats.completed}</span>
        </div>

        <div className={[styles.statCard, styles.pending].join(' ')} data-testid="stat-pending">
          <div className={styles.statHeader}>
            <span className={styles.statTitle}>Pending</span>
            <span className={styles.statIcon}>⏳</span>
          </div>
          <span className={styles.statValue}>{stats.pending}</span>
        </div>

        <div className={[styles.statCard, styles.overdue].join(' ')} data-testid="stat-overdue">
          <div className={styles.statHeader}>
            <span className={styles.statTitle}>Overdue</span>
            <span className={styles.statIcon}>⚠️</span>
          </div>
          <span className={styles.statValue}>{stats.overdue}</span>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Recent Tasks</h3>
          {tasks.length > 0 && (
            <Link href="/tasks" className={styles.viewAllLink}>
              View All Tasks →
            </Link>
          )}
        </div>

        {recentTasks.length === 0 ? (
          <div className={styles.emptyState}>
            <span style={{ fontSize: '2.5rem' }}>📭</span>
            <p className={styles.emptyText}>No tasks found. Get started by creating your first task!</p>
            <Link href="/tasks/new">
              <Button variant="secondary" size="sm">
                Create Task
              </Button>
            </Link>
          </div>
        ) : (
          <div className={styles.recentGrid} data-testid="recent-tasks-list">
            {recentTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
