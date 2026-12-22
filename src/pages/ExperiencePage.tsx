import { Link } from 'react-router';
import { PageShell } from '../components/PageShell';
import { RESUME } from '../lib/site';
import styles from './ExperiencePage.module.css';
import list from './ProjectsPage.module.css';

const PIPELINE = [
  { step: 'storyboard', text: 'plan the lesson, scene by scene' },
  { step: 'narrate', text: 'text to speech' },
  { step: 'animate', text: 'SVG scenes, run in a sandbox' },
  { step: 'sync', text: 'visuals timed to the voice' },
  { step: 'caption', text: 'on-screen text' },
];

/** The lead work item. `teaser` is the home page version, which links here. */
export function TrekVideo({ teaser = false }: { teaser?: boolean }) {
  return (
    <section aria-labelledby="trekvideo-heading" className={styles.lead}>
      <p className={styles.label}>APPLIED AI · AT TREKAI</p>
      <h2 id="trekvideo-heading" className={styles.leadTitle}>
        {teaser ? <Link to="/experience">TrekVideo</Link> : 'TrekVideo'}
      </h2>
      <p className={styles.leadText}>
        I built TrekVideo, which generates narrated, animated lesson videos for teachers. It takes a lesson from storyboard to finished
        video, with the animation timed to the narration.
      </p>
      <ol className={styles.pipeline} aria-label="How a video is made">
        {PIPELINE.map(({ step, text }) => (
          <li key={step}>
            <strong>{step}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ol>
      {teaser ? (
        <p>
          <Link to="/experience" className={styles.more}>
            → more about my work at TrekAI
          </Link>
        </p>
      ) : (
        <ul className={styles.points}>
          <li>
            <strong>The generated animation is sandboxed.</strong> Scenes are SVG animations that run isolated from the rest of the app.
          </li>
          <li>
            <strong>It's multi-tenant.</strong> One system serves many organizations, with sign-in through Keycloak.
          </li>
          <li>
            <strong>It's built for teachers,</strong> with an interface inside the learning management system.
          </li>
        </ul>
      )}
    </section>
  );
}

export function ExperiencePage() {
  return (
    <PageShell current="experience">
      <title>experience — bayan</title>
      <meta name="description" content="Software developer at TrekAI: TrekVideo, applied AI and the infrastructure behind it." />
      <main className={list.main}>
        <header className={list.header}>
          <h1 className={list.title}>~/experience</h1>
          <p>
            <a href={RESUME} download="Bayan-Mardon-Resume.pdf" className={styles.more}>
              ↓ download my resume (PDF)
            </a>
          </p>
        </header>

        <div className={styles.job}>
          <p className={styles.role}>Software Developer, TrekAI</p>
          <p className={styles.when}>Jun 2025 → now · remote</p>
        </div>
        <TrekVideo />

        <h2 className={styles.heading}>── also at TrekAI</h2>
        <ul className={styles.points}>
          <li>
            <strong>Image generation in chat, with 3x lower latency.</strong> I shipped Gemini image generation in LangChain.
          </li>
          <li>
            <strong>Releases across about 10 services.</strong> I led the CI/CD migration for TrekCAP: reusable GitHub Actions, release gates
            that protect proprietary code, and a test of the whole stack before anything deploys.
          </li>
        </ul>

        <div className={`${styles.job} ${styles.earlier}`}>
          <h2 className={styles.role}>Data Entry Intern, TrekAI</h2>
          <p className={styles.when}>Mar 2025 → Jun 2025</p>
        </div>
        <ul className={styles.points}>
          <li>
            <strong>3 hours down to 60 seconds.</strong> I automated PDF, text and webpage parsing in Python, and cleaned text data for
            fine-tuning language models.
          </li>
        </ul>

        <h2 className={styles.heading}>── education</h2>
        <div className={styles.job}>
          <p className={styles.role}>BS Computer Science, Georgia Tech</p>
          <p className={styles.when}>expected May 2028</p>
        </div>
      </main>
    </PageShell>
  );
}
