import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { PageShell } from '../components/PageShell';
import { formatSpan, getProject, type Project } from '../lib/projects';
import { mdxComponents } from '../mdx/components';
import { NotFoundPage } from './NotFoundPage';
import post from './PostPage.module.css';
import styles from './ProjectPage.module.css';
import { StatusBadge } from './ProjectsPage';

export function ProjectPage() {
  const { slug = '' } = useParams();
  const project = getProject(slug);
  if (!project) return <NotFoundPage />;
  return <ProjectView key={project.slug} project={project} />;
}

function ProjectLinkItem({ label, href }: { label: string; href: string }) {
  return href.startsWith('/') ? (
    <Link to={href} className={styles.link}>
      → {label}
    </Link>
  ) : (
    <a href={href} className={styles.link} rel="noopener noreferrer">
      ↗ {label}
    </a>
  );
}

function ProjectView({ project }: { project: Project }) {
  const body = useMemo(() => <project.Content components={mdxComponents} />, [project]);
  const ticket = [
    { label: 'DATUM', value: formatSpan(project), accent: true },
    { label: 'ROLLE', value: project.role },
    { label: 'TEAM', value: project.team.length > 0 ? `with ${project.team.join(', ')}` : 'solo' },
    ...(project.context ? [{ label: 'ORT', value: project.context }] : []),
  ];

  return (
    <PageShell current="projects">
      <title>{`${project.title} — bayan`}</title>
      <meta name="description" content={project.summary} />
      <meta property="og:title" content={project.title} />
      <meta property="og:description" content={project.summary} />
      {project.cover && <meta property="og:image" content={project.cover.src} />}

      <main className={post.main}>
        <nav aria-label="Breadcrumb" className={post.breadcrumb}>
          <Link to="/projects" className={post.crumbLink}>
            ← ~/projects
          </Link>
          <span aria-current="page"> / {project.slug}</span>
        </nav>

        <header className={post.postHeader}>
          <p className={styles.statusLine}>
            <StatusBadge status={project.status} />
            {project.award && <span className={styles.award}>★ {project.award}</span>}
            {project.metric && (
              <span className={styles.metric}>
                <strong>{project.metric.value}</strong> {project.metric.label}
              </span>
            )}
          </p>
          <h1 id="project-title" className={post.title}>
            {project.title}
          </h1>
          <p className={post.summary}>{project.summary}</p>
          <dl className={post.ticket}>
            {ticket.map((c) => (
              <div key={c.label} className={post.ticketCell}>
                <dt className={post.ticketLabel}>{c.label}</dt>
                <dd className={c.accent ? `${post.ticketValue} ${post.accent}` : post.ticketValue}>{c.value}</dd>
              </div>
            ))}
          </dl>
        </header>

        {project.cover && (
          <img
            src={project.cover.src}
            alt={project.cover.alt}
            width={project.cover.width}
            height={project.cover.height}
            className={styles.cover}
            decoding="async"
          />
        )}

        <div className={styles.layout}>
          <article className={post.article} aria-labelledby="project-title">
            <div className={post.prose}>{body}</div>
            <footer className={post.articleFooter}>
              <p className={post.byline}>— bayan</p>
              <p className={post.eof} aria-hidden="true">
                EOF
              </p>
            </footer>
          </article>

          <aside className={styles.facts} aria-label="Project details">
            {project.links.length > 0 && (
              <section>
                <h2 className={styles.factsHeading}>links</h2>
                <ul className={styles.factsList}>
                  {project.links.map((l) => (
                    <li key={l.href}>
                      <ProjectLinkItem {...l} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h2 className={styles.factsHeading}>stack</h2>
              <ul className={styles.stack}>
                {project.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </PageShell>
  );
}
