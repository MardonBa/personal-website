import { useReadingProgress } from '../lib/readingProgress';
import { NAV_ITEMS, type PageKey } from './nav';
import styles from './SiteFooter.module.css';

/** tmux-style status bar. Shows live reading progress when rendered inside a ReadingProgressProvider. */
export function SiteFooter({ current, file = 'post.md' }: { current?: PageKey; file?: string }) {
  const progress = useReadingProgress();
  return (
    <footer className={styles.footer}>
      <span>
        [bayan]{' '}
        {NAV_ITEMS.map(({ key }, i) => `${i}:${key}${key === current ? '*' : ''}`).join(' ')}
      </span>
      {progress !== null && (
        <span>
          {file} · {progress}%
        </span>
      )}
    </footer>
  );
}
