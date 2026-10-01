import { useState } from 'react';
import type { TocEntry } from '../../lib/posts';
import { useReadingProgress } from '../../lib/readingProgress';
import styles from './Toc.module.css';

function TocList({ toc, active, id, onNavigate }: { toc: TocEntry[]; active?: string; id?: string; onNavigate?: () => void }) {
  // Short closing sections never reach the scroll-spy line; at the end of the article, the last one is current.
  const finished = useReadingProgress() === 100;
  if (finished) active = toc.at(-1)?.id;
  return (
    <ol id={id} className={styles.list}>
      {toc.map((t) => (
        <li key={t.id}>
          <a href={`#${t.id}`} className={styles.link} aria-current={t.id === active ? 'true' : undefined} onClick={onNavigate}>
            <span className={styles.num}>{t.index}</span>
            {t.label}
          </a>
        </li>
      ))}
    </ol>
  );
}

const BAR_WIDTH = 10;

export function asciiBar(percent: number): string {
  const filled = Math.round((percent / 100) * BAR_WIDTH);
  return `[${'#'.repeat(filled)}${'-'.repeat(BAR_WIDTH - filled)}]`;
}

function ProgressBox() {
  const progress = useReadingProgress() ?? 0;
  return (
    <div
      className={styles.progress}
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      <p aria-hidden="true">reading</p>
      <p className={styles.bar} aria-hidden="true">
        {asciiBar(progress)} {progress}%
      </p>
    </div>
  );
}

/** Sticky sidebar, shown at ≥ 1024px. */
export function TocSidebar({ toc, active }: { toc: TocEntry[]; active?: string }) {
  return (
    <nav aria-labelledby="toc-heading" className={styles.sidebar}>
      <p id="toc-heading" className={styles.heading}>
        <span className={styles.dollar} aria-hidden="true">
          ${' '}
        </span>
        <span aria-hidden="true">grep "^##" post.md</span>
        <span className="visually-hidden">Contents</span>
      </p>
      <TocList toc={toc} active={active} />
      <ProgressBox />
    </nav>
  );
}

/** Collapsible bar, shown below 1024px. */
export function MobileToc({ toc, active }: { toc: TocEntry[]; active?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Contents" className={styles.mobile}>
      <button type="button" className={styles.toggle} aria-expanded={open} aria-controls="toc-mobile" onClick={() => setOpen((o) => !o)}>
        <span>
          <span className={styles.caret} aria-hidden="true">
            {open ? '▾' : '▸'}
          </span>{' '}
          contents
        </span>
        <span className={styles.count}>
          {toc.length} {toc.length === 1 ? 'section' : 'sections'}
        </span>
      </button>
      {open && (
        <div className={styles.mobileBody}>
          <TocList id="toc-mobile" toc={toc} active={active} onNavigate={() => setOpen(false)} />
        </div>
      )}
    </nav>
  );
}
