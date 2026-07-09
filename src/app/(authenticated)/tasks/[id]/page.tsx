'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Task } from '@/lib/types';
import { Button } from '@/components/Button/Button';
import { Badge } from '@/components/Badge/Badge';
import { Modal } from '@/components/Modal/Modal';
import styles from './taskDetail.module.css';

interface TaskDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function TaskDetailPage({ params }: TaskDetailPageProps) {
  const router = useRouter();
  const { id } = use(params);
  
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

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
        console.error('Failed to fetch task details:', err);
        setError('An error occurred while loading task details');
      } finally {
        setLoading(false);
      }
    }

    fetchTask();
  }, [id]);

  const handleToggleStatus = async () => {
    if (!task) return;

    setIsToggling(true);
    try {
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const result = await response.json();
        setTask(result.data);
      }
    } catch (err) {
      console.error('Failed to toggle status:', err);
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setIsDeleteModalOpen(false);
        router.push('/tasks');
        router.refresh();
      } else {
        alert('Failed to delete task');
      }
    } catch (err) {
      console.error('Failed to delete task:', err);
      alert('An error occurred while deleting task');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDueDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const isOverdue = () => {
    if (!task || task.status === 'completed') return false;
    const today = new Date().toISOString().split('T')[0];
    return task.dueDate < today;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <div className="pulse" style={{ color: 'var(--color-text-secondary)' }}>
            Loading task details...
          </div>
        </div>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className={styles.container}>
        <Link href="/tasks" className={styles.backLink}>
          ← Back to Tasks
        </Link>
        <div className={styles.card} style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <span style={{ fontSize: '3rem' }}>🔍</span>
          <h3 style={{ marginTop: '1rem', color: 'var(--color-danger)' }}>{error || 'Task Not Found'}</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
            The task you are looking for does not exist or has been deleted.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container} data-testid="task-detail-page">
      <Link href="/tasks" className={styles.backLink}>
        ← Back to Tasks
      </Link>

      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.metaRow}>
            <Badge type="priority" value={task.priority} data-testid="task-priority" />
            <Badge type="status" value={task.status} data-testid="task-status" />
          </div>
          <h2 className={[
            styles.title,
            task.status === 'completed' ? styles.completedTitle : ''
          ].join(' ')} data-testid="task-title">
            {task.title}
          </h2>
          <div className={styles.infoRow} data-testid="task-due-date">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span style={{ color: isOverdue() ? 'var(--color-danger)' : 'inherit', fontWeight: isOverdue() ? '600' : 'normal' }}>
              {isOverdue() ? 'Overdue: ' : 'Due: '}
              {formatDueDate(task.dueDate)}
            </span>
          </div>
        </div>

        <div className={styles.descriptionSection}>
          <span className={styles.sectionLabel}>Description</span>
          {task.description ? (
            <p className={styles.description} data-testid="task-description">
              {task.description}
            </p>
          ) : (
            <p className={[styles.description, styles.noDescription].join(' ')} data-testid="task-description">
              No description provided.
            </p>
          )}
        </div>

        <div className={styles.actions}>
          <div className={styles.leftActions}>
            <Button
              variant="secondary"
              onClick={handleToggleStatus}
              isLoading={isToggling}
              data-testid="toggle-status-button"
            >
              {task.status === 'completed' ? 'Mark Pending' : 'Mark Completed'}
            </Button>
          </div>
          
          <Link href={`/tasks/${task.id}/edit`}>
            <Button variant="secondary" data-testid="edit-task-button">
              Edit
            </Button>
          </Link>
          
          <Button
            variant="danger"
            onClick={() => setIsDeleteModalOpen(true)}
            data-testid="delete-task-button"
          >
            Delete
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Task"
        data-testid="delete-confirm-modal"
      >
        <p>Are you sure you want to delete this task? This action cannot be undone.</p>
        <div className={styles.modalActions}>
          <Button
            variant="secondary"
            onClick={() => setIsDeleteModalOpen(false)}
            disabled={isDeleting}
            data-testid="delete-cancel-button"
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            isLoading={isDeleting}
            data-testid="delete-confirm-button"
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
