import type { ReactNode } from 'react';
import type { PageKey } from './nav';
import styles from './PageShell.module.css';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/** Page root: establishes the inline-size container, then header / content / footer. */
export function PageShell({ current, children }: { current?: PageKey; children: ReactNode }) {
  return (
    <div className={styles.root}>
      <SiteHeader current={current} />
      <div className={styles.body}>{children}</div>
      <SiteFooter current={current} />
    </div>
  );
}
