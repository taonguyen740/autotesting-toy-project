import React from 'react';
import styles from './Badge.module.css';
import { Priority, TaskStatus } from '@/lib/types';

interface BadgeProps {
  type: 'priority' | 'status';
  value: Priority | TaskStatus;
  'data-testid'?: string;
}

export function Badge({ type, value, 'data-testid': testId }: BadgeProps) {
  const badgeClass = [
    styles.badge,
    styles[value]
  ].join(' ');

  return (
    <span className={badgeClass} data-testid={testId}>
      {value}
    </span>
  );
}
