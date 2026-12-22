import { Link } from 'react-router';
import { PageShell } from '../components/PageShell';
import { getAllProjects, type Project } from '../lib/projects';
import styles from './ProjectsPage.module.css';

const pad2 = (n: number) => String(n).padStart(2, '0');

export function StatusBadge({ status, className }: { status: Project['status']; className?: string }) {
  return <span className={[styles.status, styles[`status-${status}`], className].filter(Boolean).join(' ')}>● {status}</span>;
}

function ProjectTile({ project, index }: { project: Project; index: number }) {
  return (
    <li className={styles.tileItem}>
      <Link to={`/projects/${project.slug}`} className={styles.tile}>
        <span className={styles.tl}>{pad2(index + 1)}</span>
        <StatusBadge status={project.status} className={styles.tr} />
        <h3 className={styles.tileTitle}>{project.title}/</h3>
        <p className={styles.tileSummary}>{project.summary}</p>
        {project.award && <p className={styles.award}>★ {project.award}</p>}
        {project.metric && (
          <p className={styles.tileMetric}>
            <span className={styles.metricValue}>{project.metric.value}</span> {project.metric.label}
          </p>
        )}
        <div className={styles.tileMeta}>
          <span>{project.team.length > 0 ? 'team' : 'solo'}</span>
          <span>{project.stack.slice(0, 3).join(' · ')}</span>
        </div>
      </Link>
    </li>
  );
}

export function ProjectRow({ project }: { project: Project }) {
  return (
    <li>
      <Link to={`/projects/${project.slug}`} className={styles.row}>
        <time dateTime={project.date} className={styles.rowDate}>
          {project.date}
        </time>
        <span className={styles.rowBody}>
          <span className={styles.rowTitle}>
            {project.title}
            {project.award && <span className={styles.award}> ★ {project.award}</span>}
          </span>
          <span className={styles.rowSummary}>{project.summary}</span>
        </span>
        <StatusBadge status={project.status} />
      </Link>
    </li>
  );
}

export function ProjectsPage() {
  const projects = getAllProjects();
  const featured = projects.filter((p) => p.section === 'featured');
  const research = projects.filter((p) => p.section === 'research');
  const more = projects.filter((p) => p.section === 'more');

  return (
    <PageShell current="projects">
      <title>projects — bayan</title>
      <meta name="description" content="Things I've built: robotics, AI tooling, ML research and systems." />
      <main className={styles.main}>
        <header className={styles.header}>
          <h1 className={styles.title}>~/projects</h1>
          <p className={styles.toolbar}>
            <span>$ ls -lt ~/projects</span>
            <span>
              {projects.length} entries{projects[0] && ` · latest ${projects[0].date}`}
            </span>
          </p>
        </header>

        {featured.length > 0 && (
          <section aria-labelledby="featured-heading">
            <h2 id="featured-heading" className={styles.sectionHeading}>
              ── featured
            </h2>
            <ul className={styles.tiles}>
              {featured.map((p, i) => (
                <ProjectTile key={p.slug} project={p} index={i} />
              ))}
            </ul>
          </section>
        )}

        {research.length > 0 && (
          <section aria-labelledby="research-heading" className={styles.board}>
            <h2 id="research-heading" className={styles.boardHeading}>
              <span lang="de">FORSCHUNG</span> · RESEARCH IN PROGRESS
            </h2>
            <ul className={styles.boardList}>
              {research.map((p) => (
                <ProjectRow key={p.slug} project={p} />
              ))}
            </ul>
          </section>
        )}

        {more.length > 0 && (
          <section aria-labelledby="more-heading" className={styles.board}>
            <h2 id="more-heading" className={styles.boardHeading}>
              <span lang="de">WEITERE</span> · EVERYTHING ELSE
            </h2>
            <ul className={styles.boardList}>
              {more.map((p) => (
                <ProjectRow key={p.slug} project={p} />
              ))}
            </ul>
          </section>
        )}
      </main>
    </PageShell>
  );
}
