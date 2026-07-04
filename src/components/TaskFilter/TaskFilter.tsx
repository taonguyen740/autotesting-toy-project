'use client';

import React from 'react';
import { TaskStatus } from '@/lib/types';
import { Button } from '@/components/Button/Button';
import { Input } from '@/components/Input/Input';
import styles from './TaskFilter.module.css';

interface TaskFilterProps {
  currentSearch: string;
  currentStatus: TaskStatus | 'all';
  onSearchChange: (search: string) => void;
  onStatusChange: (status: TaskStatus | 'all') => void;
}

export function TaskFilter({
  currentSearch,
  currentStatus,
  onSearchChange,
  onStatusChange
}: TaskFilterProps) {
  return (
    <div className={styles.filterBar}>
      <div className={styles.searchWrapper}>
        <Input
          type="text"
          placeholder="Search tasks..."
          value={currentSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          data-testid="search-input"
        />
      </div>
      <div className={styles.statusFilters}>
        <Button
          variant={currentStatus === 'all' ? 'primary' : 'secondary'}
          onClick={() => onStatusChange('all')}
          className={styles.filterBtn}
          data-testid="filter-status-all"
        >
          All
        </Button>
        <Button
          variant={currentStatus === 'pending' ? 'primary' : 'secondary'}
          onClick={() => onStatusChange('pending')}
          className={styles.filterBtn}
          data-testid="filter-status-pending"
        >
          Pending
        </Button>
        <Button
          variant={currentStatus === 'completed' ? 'primary' : 'secondary'}
          onClick={() => onStatusChange('completed')}
          className={styles.filterBtn}
          data-testid="filter-status-completed"
        >
          Completed
        </Button>
      </div>
    </div>
  );
}
