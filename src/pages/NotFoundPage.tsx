import { Link } from 'react-router';
import { PageShell } from '../components/PageShell';
import styles from './SimplePage.module.css';

export function NotFoundPage() {
  return (
    <PageShell>
      <title>404 — bayan</title>
      <main className={styles.main}>
        <h1 className={styles.title}>404</h1>
        <p className={styles.text}>
          <span className={styles.err}>cat:</span> no such file or directory.{' '}
          <Link to="/blog" className={styles.link}>
            ← ~/blog
          </Link>
        </p>
      </main>
    </PageShell>
  );
}
