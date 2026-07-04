'use client';

import React from 'react';
import styles from './Button.module.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  'data-testid'?: string;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  'data-testid': testId,
  ...props
}: ButtonProps) {
  const buttonClass = [
    styles.button,
    styles[variant],
    styles[size],
    className
  ].join(' ');

  return (
    <button
      className={buttonClass}
      disabled={disabled || isLoading}
      data-testid={testId}
      {...props}
    >
      {isLoading && (
        <span
          className={[
            styles.spinner,
            variant === 'ghost' || variant === 'secondary' ? styles.spinnerGhost : ''
          ].join(' ')}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
