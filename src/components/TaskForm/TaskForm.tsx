'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Priority, Task } from '@/lib/types';
import { Button } from '@/components/Button/Button';
import { Input } from '@/components/Input/Input';
import styles from './TaskForm.module.css';

interface TaskFormProps {
  initialData?: Partial<Task>;
  onSubmit: (data: { title: string; description: string; priority: Priority; dueDate: string }) => Promise<void>;
  submitLabel?: string;
  cancelHref: string;
}

export function TaskForm({
  initialData,
  onSubmit,
  submitLabel = 'Save Task',
  cancelHref
}: TaskFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [priority, setPriority] = useState<Priority>((initialData?.priority as Priority) || 'medium');
  
  // Set default due date to 7 days from now if not provided
  const getDefaultDueDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  };
  const [dueDate, setDueDate] = useState(initialData?.dueDate || getDefaultDueDate());

  const [titleError, setTitleError] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    let isValid = true;
    if (!title.trim()) {
      setTitleError('Title is required');
      isValid = false;
    } else if (title.trim().length < 3) {
      setTitleError('Title must be at least 3 characters long');
      isValid = false;
    } else {
      setTitleError('');
    }
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate,
      });
      setFormSuccess('Task saved successfully!');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Something went wrong';
      setFormError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} data-testid="task-form">
      {formSuccess && (
        <div className={styles.successMessage} data-testid="form-success">
          {formSuccess}
        </div>
      )}
      
      {formError && (
        <div className={styles.errorMessage} data-testid="form-error">
          {formError}
        </div>
      )}

      <Input
        label="Task Title *"
        type="text"
        placeholder="Enter task title"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (titleError) setTitleError('');
        }}
        error={titleError}
        data-testid="title-input"
        disabled={isSubmitting}
      />

      <div className={styles.fieldGroup}>
        <label htmlFor="description" className={styles.label}>Description</label>
        <textarea
          id="description"
          className={styles.textarea}
          placeholder="Enter task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          data-testid="description-input"
          disabled={isSubmitting}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.fieldGroup}>
          <label htmlFor="priority" className={styles.label}>Priority</label>
          <select
            id="priority"
            className={styles.select}
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            data-testid="priority-select"
            disabled={isSubmitting}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <Input
          label="Due Date"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          data-testid="due-date-input"
          disabled={isSubmitting}
        />
      </div>

      <div className={styles.actions}>
        <Link href={cancelHref} className={styles.cancelBtn} data-testid="cancel-button">
          <Button type="button" variant="secondary" disabled={isSubmitting}>
            Cancel
          </Button>
        </Link>
        <Button 
          type="submit" 
          variant="primary" 
          isLoading={isSubmitting}
          data-testid="submit-button"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
