import { useEffect, useMemo, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { PageShell } from '../components/PageShell';
import { getAllPosts, getNeighbors, getPost, type Post } from '../lib/posts';
import { ReadingProgressProvider } from '../lib/readingProgress';
import { useScrollSpy } from '../lib/useScrollSpy';
import { mdxComponents } from '../mdx/components';
import { NotFoundPage } from './NotFoundPage';
import styles from './PostPage.module.css';
import { MobileToc, TocSidebar } from './post/Toc';

const pad2 = (n: number) => String(n).padStart(2, '0');

export function PostPage() {
  const { slug = '' } = useParams();
  const post = getPost(slug);
  if (!post) return <NotFoundPage />;
  // Keyed so per-post state (TOC open, copy buttons) resets between posts.
  return <PostView key={post.slug} post={post} />;
}

function PostMeta({ post }: { post: Post }) {
  const title = `${post.title} — bayan`;
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={post.summary} />
      <meta property="og:type" content="article" />
      <meta property="og:title" content={post.title} />
      <meta property="og:description" content={post.summary} />
      <meta property="article:published_time" content={post.date} />
      {post.updated && <meta property="article:modified_time" content={post.updated} />}
      {post.tags.map((t) => (
        <meta key={t} property="article:tag" content={t} />
      ))}
    </>
  );
}

function TicketStrip({ post }: { post: Post }) {
  const cells: { label: string; value: string; accent?: boolean; dateTime?: string }[] = [
    { label: 'DATUM', value: post.date, accent: true, dateTime: post.date },
    { label: 'DAUER', value: `${post.readingTime} min` },
  ];
  if (post.series) cells.push({ label: 'SERIE', value: `month ${pad2(post.series.index)} / ${pad2(post.series.total)}` });
  if (post.updated) cells.push({ label: 'UPDATED', value: post.updated, dateTime: post.updated });

  return (
    <dl className={styles.ticket}>
      {cells.map((c) => (
        <div key={c.label} className={styles.ticketCell}>
          <dt className={styles.ticketLabel}>{c.label}</dt>
          <dd className={c.accent ? `${styles.ticketValue} ${styles.accent}` : styles.ticketValue}>
            {c.dateTime ? <time dateTime={c.dateTime}>{c.value}</time> : c.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Departures({ slug }: { slug: string }) {
  const { newer, older } = getNeighbors(getAllPosts(), slug);
  if (!newer && !older) return null;
  const rows = [
    newer && { post: newer, dir: 'newer →' },
    older && { post: older, dir: '← older' },
  ].filter((r) => !!r);

  return (
    <nav aria-labelledby="departures-heading" className={styles.board}>
      <h2 id="departures-heading" className={styles.boardHeading}>
        <span lang="de">NÄCHSTE ABFAHRTEN</span> · NEXT DEPARTURES
      </h2>
      <ul className={styles.boardList}>
        {rows.map(({ post, dir }) => (
          <li key={post.slug}>
            <Link to={`/blog/${post.slug}`} className={styles.boardRow}>
              <time dateTime={post.date} className={styles.boardDate}>
                {post.date}
              </time>
              <span className={styles.boardTitle}>{post.title}</span>
              <span className={styles.boardDir}>{dir}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PostView({ post }: { post: Post }) {
  const articleRef = useRef<HTMLElement>(null);
  const { hash } = useLocation();
  const active = useScrollSpy(useMemo(() => post.toc.map((t) => t.id), [post.toc]));
  // Scroll-spy updates re-render this view; the MDX body doesn't need to follow.
  const body = useMemo(() => <post.Content components={mdxComponents} />, [post]);

  // Content renders after the browser's own hash scroll, so redo it once on mount.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- first render of this post only

  return (
    <ReadingProgressProvider target={articleRef}>
      <PostMeta post={post} />
      <PageShell current="blog">
        <main className={styles.main}>
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <Link to="/blog" className={styles.crumbLink}>
              ← ~/blog
            </Link>
            <span aria-current="page"> / {post.slug}</span>
          </nav>

          <header className={styles.postHeader}>
            {(post.pinned || post.tags.length > 0) && (
              <ul className={styles.tags} aria-label="Tags">
                {post.pinned && <li className={styles.pinned}>◆ PINNED</li>}
                {post.tags.map((t) => (
                  <li key={t} className={styles.tag}>
                    {t}
                  </li>
                ))}
              </ul>
            )}
            <h1 id="post-title" className={styles.title}>{post.title}</h1>
            <p className={styles.summary}>{post.summary}</p>
            <TicketStrip post={post} />
          </header>

          {post.toc.length > 0 && <MobileToc toc={post.toc} active={active} />}

          <div className={styles.layout}>
            <article ref={articleRef} className={styles.article} aria-labelledby="post-title">
              <div className={styles.prose}>
                {body}
              </div>
              <footer className={styles.articleFooter}>
                <p className={styles.byline}>
                  — bayan
                  {post.related && (
                    <>
                      {' · '}
                      {post.related.href.startsWith('/') ? (
                        <Link to={post.related.href} className={styles.related}>
                          related: {post.related.label}
                        </Link>
                      ) : (
                        <a href={post.related.href} className={styles.related}>
                          related: {post.related.label}
                        </a>
                      )}
                    </>
                  )}
                </p>
                <p className={styles.eof} aria-hidden="true">
                  EOF
                </p>
              </footer>
            </article>
            {post.toc.length > 0 && <TocSidebar toc={post.toc} active={active} />}
          </div>

          <Departures slug={post.slug} />
        </main>
      </PageShell>
    </ReadingProgressProvider>
  );
}
