import { Link } from 'react-router';
import { PageShell } from '../components/PageShell';
import { getAllPosts } from '../lib/posts';
import styles from './ProjectsPage.module.css';

export function BlogPage() {
  const posts = getAllPosts();
  return (
    <PageShell current="blog">
      <title>blog — bayan</title>
      <meta name="description" content="Notes on what I'm building and learning." />
      <main className={styles.main}>
        <header className={styles.header}>
          <h1 className={styles.title}>~/blog</h1>
          <p className={styles.toolbar}>
            <span>$ ls -lt ~/blog</span>
            <span>
              {posts.length} entries{posts[0] && ` · latest ${posts[0].date}`}
            </span>
          </p>
        </header>
        {posts.length === 0 ? (
          <p>The blog is empty for now.</p>
        ) : (
          <section aria-labelledby="departures-heading">
            <div className={styles.board} style={{ marginTop: 0 }}>
              <h2 id="departures-heading" className={styles.boardHeading}>
                <span lang="de">ABFAHRTEN</span> · DEPARTURES
              </h2>
              <ul className={styles.boardList}>
                {posts.map((p) => (
                  <li key={p.slug}>
                    <Link to={`/blog/${p.slug}`} className={styles.row}>
                      <time dateTime={p.date} className={styles.rowDate}>
                        {p.date}
                      </time>
                      <span className={styles.rowBody}>
                        <span className={styles.rowTitle}>{p.title}</span>
                        <span className={styles.rowSummary}>{p.summary}</span>
                      </span>
                      <span className={styles.status}>{p.readingTime} min</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </PageShell>
  );
}
