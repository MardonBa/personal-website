import { PageShell } from '../components/PageShell';
import type { PageKey } from '../components/nav';
import styles from './StubPage.module.css';

/** Placeholder for pages built separately (home, blog index, projects, contact). */
export function StubPage({ page }: { page: PageKey }) {
  return (
    <PageShell current={page}>
      <title>{`${page} — bayan`}</title>
      <main className={styles.main}>
        <h1 className={styles.title}>~/{page === 'home' ? '' : page}</h1>
        <p className={styles.text}>not built yet.</p>
      </main>
    </PageShell>
  );
}
