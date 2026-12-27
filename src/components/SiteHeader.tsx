import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { NAV_ITEMS, type PageKey } from './nav';
import styles from './SiteHeader.module.css';
import { useSiteMode } from './Terminal';

/** Keep in sync with the media queries in SiteHeader.module.css. */
const WIDE_NAV_QUERY = '(min-width: 760px)';

export function SiteHeader({ current }: { current?: PageKey }) {
  const { mode, setMode } = useSiteMode();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { pathname, hash } = useLocation();

  // Close on navigation (links also close it directly, for same-page clicks).
  useEffect(() => setOpen(false), [pathname, hash]);

  // Close when the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia(WIDE_NAV_QUERY);
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Escape closes and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link to="/" className={styles.home}>
          ~/bayan<span className={styles.cursor}>_</span>
        </Link>

        <nav aria-label="Primary" className={styles.wideNav}>
          {NAV_ITEMS.map(({ key, to }) => (
            <Link key={key} to={to} className={styles.wideLink} aria-current={key === current ? 'page' : undefined}>
              {key === current ? `[${key}]` : `./${key}`}
            </Link>
          ))}
          <button type="button" className={styles.wideLink} aria-pressed={mode === 'term'} onClick={() => setMode(mode === 'term' ? 'ui' : 'term')}>
            {mode === 'term' ? '[ui]' : './term'}
          </button>
        </nav>

        <button
          ref={buttonRef}
          type="button"
          className={styles.waffle}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            {[1, 7, 13].flatMap((y) => [1, 7, 13].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" />))}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Primary" className={styles.mobileNav}>
          <p className={styles.prompt} aria-hidden="true">
            <span className={styles.dollar}>$</span> ls ~/
          </p>
          <ul className={styles.mobileList}>
            {NAV_ITEMS.map(({ key, to }, i) => {
              const isCurrent = key === current;
              return (
                <li key={key}>
                  <Link
                    to={to}
                    className={styles.mobileLink}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span>
                      <span className={styles.marker} aria-hidden="true">
                        {isCurrent ? '>' : ' '}
                      </span>{' '}
                      ./{key}
                    </span>
                    <span className={styles.index} aria-hidden="true">
                      {i}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
