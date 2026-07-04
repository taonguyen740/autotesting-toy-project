'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Task } from '@/lib/types';
import { Badge } from '@/components/Badge/Badge';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const router = useRouter();
  
  const handleCardClick = () => {
    router.push(`/tasks/${task.id}`);
  };

  const isOverdue = () => {
    if (task.status === 'completed') return false;
    const today = new Date().toISOString().split('T')[0];
    return task.dueDate < today;
  };

  const formatDueDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div 
      className={[
        styles.card,
        styles[task.priority]
      ].join(' ')}
      onClick={handleCardClick}
      data-testid={`task-card-${task.id}`}
    >
      <div className={styles.header}>
        <h4 className={[
          styles.title,
          task.status === 'completed' ? styles.completedTitle : ''
        ].join(' ')}>
          {task.title}
        </h4>
      </div>

      {task.description && (
        <p className={styles.description}>
          {task.description}
        </p>
      )}

      <div className={styles.footer}>
        <div className={styles.badges}>
          <Badge type="priority" value={task.priority} />
          <Badge type="status" value={task.status} />
        </div>
        <div className={[
          styles.dueDate,
          isOverdue() ? styles.dueDateOverdue : ''
        ].join(' ')}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>
            {isOverdue() ? 'Overdue: ' : 'Due: '}
            {formatDueDate(task.dueDate)}
          </span>
        </div>
      </div>
    </div>
  );
}
