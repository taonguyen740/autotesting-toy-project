import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { LoginForm } from '@/components/LoginForm/LoginForm';
import styles from './login.module.css';

export default async function LoginPage() {
  const session = await auth();
  
  if (session) {
    redirect('/dashboard');
  }

  return (
    <main className={styles.page} data-testid="login-page">
      <div className={`${styles.blob} ${styles.blob1}`} />
      <div className={`${styles.blob} ${styles.blob2}`} />
      <div className={styles.content}>
        <LoginForm />
      </div>
    </main>
  );
}
