'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/Button/Button';
import { Input } from '@/components/Input/Input';
import styles from './LoginForm.module.css';

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const result = await signIn('credentials', {
        username: username.trim(),
        password: password.trim(),
        redirect: false, // Handle redirect manually to check for errors
      });

      if (result?.error) {
        setError('Invalid username or password');
      } else {
        // Successful login, redirect to dashboard
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <svg 
            className={styles.logoIcon}
            width="28" 
            height="28" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span>TaskFlow</span>
        </div>
        <p className={styles.subtitle}>Sign in to manage your tasks & run automated tests</p>
      </div>

      {error && (
        <div className={styles.errorMessage} data-testid="error-message" role="alert">
          {error}
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit}>
        <Input
          label="Username"
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          data-testid="username-input"
          disabled={isLoading}
          autoComplete="username"
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          data-testid="password-input"
          disabled={isLoading}
          autoComplete="current-password"
        />

        <Button
          type="submit"
          variant="primary"
          className={styles.submitBtn}
          isLoading={isLoading}
          data-testid="login-button"
        >
          Sign In
        </Button>
      </form>

      <div className={styles.hint}>
        <p>💡 Hint for E2E tests:</p>
        <p>Username: <span className={styles.hintCode}>admin</span></p>
        <p>Password: <span className={styles.hintCode}>password123</span></p>
      </div>
    </div>
  );
}
