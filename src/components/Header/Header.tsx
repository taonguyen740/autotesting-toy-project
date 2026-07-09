'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/Button/Button';
import styles from './Header.module.css';

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const handleLogout = async () => {
    await signOut({ redirectTo: '/login' });
  };

  const isLinkActive = (path: string) => {
    return pathname === path || pathname?.startsWith(path + '/');
  };

  if (!session) return null;

  return (
    <header className={styles.header} data-testid="header">
      <div className={styles.container}>
        <div className={styles.left}>
          <Link href="/dashboard" className={styles.logo}>
            <svg 
              className={styles.logoIcon}
              width="24" 
              height="24" 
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
          </Link>
          <nav className={styles.nav}>
            <Link 
              href="/dashboard" 
              className={[
                styles.navLink,
                pathname === '/dashboard' ? styles.activeNavLink : ''
              ].join(' ')}
              data-testid="nav-dashboard"
            >
              Dashboard
            </Link>
            <Link 
              href="/tasks" 
              className={[
                styles.navLink,
                isLinkActive('/tasks') ? styles.activeNavLink : ''
              ].join(' ')}
              data-testid="nav-tasks"
            >
              Tasks
            </Link>
          </nav>
        </div>
        
        <div className={styles.right}>
          <div className={styles.userMenu}>
            <div className={styles.userInfo} data-testid="user-greeting">
              <span className={styles.userName}>{session.user?.name || 'Admin'}</span>
              <span className={styles.userEmail}>{session.user?.email || 'admin@taskflow.dev'}</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleLogout}
              className={styles.logoutBtn}
              data-testid="logout-button"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
