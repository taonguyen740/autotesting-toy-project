'use client';

import React, { forwardRef, useId } from 'react';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  'data-testid'?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', 'data-testid': testId, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || props.name || generatedId;
    
    return (
      <div className={styles.wrapper}>
        {label && (
          <label htmlFor={inputId} className={styles.label}>
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={[
            styles.input,
            error ? styles.inputError : '',
            className
          ].join(' ')}
          data-testid={testId}
          {...props}
        />
        {error && (
          <span 
            className={styles.errorText} 
            data-testid={testId ? `${testId}-error` : undefined}
          >
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
