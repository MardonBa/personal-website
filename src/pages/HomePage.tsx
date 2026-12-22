import { Link } from 'react-router';
import { PageShell } from '../components/PageShell';
import { useRunCommand } from '../components/Terminal';
import { getAllPosts } from '../lib/posts';
import { getAllProjects } from '../lib/projects';
import { GITHUB, RESUME } from '../lib/site';
import styles from './HomePage.module.css';
import { TrekVideo } from './ExperiencePage';
import list from './ProjectsPage.module.css';
import { ProjectRow } from './ProjectsPage';

const BANNER = [
  '██████   █████  ██    ██  █████  ███    ██',
  '██   ██ ██   ██  ██  ██  ██   ██ ████   ██',
  '██████  ███████   ████   ███████ ██ ██  ██',
  '██   ██ ██   ██    ██    ██   ██ ██  ██ ██',
  '██████  ██   ██    ██    ██   ██ ██   ████',
].join('\n');

const TRY = ['help', 'cd experience', 'cd projects', 'find python'];

export function HomePage() {
  const run = useRunCommand();
  const projects = getAllProjects();
  const featured = projects.filter((p) => p.section === 'featured');
  const current = featured.find((p) => p.status === 'active');
  const posts = getAllPosts();

  return (
    <PageShell current="home">
      <title>bayan mardon</title>
      <meta name="description" content="Bayan Mardon: projects and writing. The site is a terminal you can also click." />
      <main className={styles.main}>
        <h1 className="visually-hidden">Bayan Mardon</h1>
        <div className={styles.fetch}>
          <pre className={styles.banner} aria-hidden="true">
            {BANNER}
          </pre>
          <dl className={styles.facts}>
            <dt>who</dt>
            <dd>Bayan Mardon</dd>
            <dt>work</dt>
            <dd>
              <Link to="/experience">software developer, TrekAI</Link>
            </dd>
            <dt>school</dt>
            <dd>BS Computer Science, Georgia Tech, May 2028</dd>
            {current && (
              <>
                <dt>now</dt>
                <dd>
                  <Link to={`/projects/${current.slug}`}>{current.title}</Link>
                </dd>
              </>
            )}
            <dt>projects</dt>
            <dd>
              <Link to="/projects">{projects.length} entries</Link>
            </dd>
            <dt>blog</dt>
            <dd>
              <Link to="/blog">
                {posts.length === 0 ? 'empty for now' : `${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`}
              </Link>
            </dd>
            <dt>github</dt>
            <dd>
              <a href={GITHUB} rel="noopener noreferrer">
                MardonBa
              </a>
            </dd>
            <dt>resume</dt>
            <dd>
              <a href={RESUME} download="Bayan-Mardon-Resume.pdf">
                download PDF
              </a>
            </dd>
          </dl>
        </div>

        <div className={styles.try}>
          <p>This site is a terminal. Type a command below, or click one:</p>
          <ul>
            {TRY.map((c) => (
              <li key={c}>
                <button type="button" onClick={() => run(c)}>
                  <span aria-hidden="true">$ </span>
                  {c}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <TrekVideo teaser />

        <section aria-labelledby="featured-heading" className={list.board}>
          <h2 id="featured-heading" className={list.boardHeading}>
            FEATURED PROJECTS
          </h2>
          <ul className={list.boardList}>
            {featured.map((p) => (
              <ProjectRow key={p.slug} project={p} />
            ))}
          </ul>
        </section>
      </main>
    </PageShell>
  );
}
