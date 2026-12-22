import { PageShell } from '../components/PageShell';
import { EMAIL, GITHUB, LINKEDIN } from '../lib/site';
import styles from './SimplePage.module.css';

export function ContactPage() {
  return (
    <PageShell current="contact">
      <title>contact — bayan</title>
      <main className={styles.main}>
        <h1 className={styles.title}>~/contact</h1>
        <p className={styles.text}>
          email{' '}
          <a href={`mailto:${EMAIL}`} className={styles.link}>
            {EMAIL}
          </a>
          <br />
          linkedin{' '}
          <a href={LINKEDIN} className={styles.link} rel="noopener noreferrer">
            {LINKEDIN.replace('https://www.', '')}
          </a>
          <br />
          github{' '}
          <a href={GITHUB} className={styles.link} rel="noopener noreferrer">
            {GITHUB.replace('https://', '')}
          </a>
        </p>
      </main>
    </PageShell>
  );
}
