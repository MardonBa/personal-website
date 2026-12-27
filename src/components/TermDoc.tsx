import { useMemo } from 'react';
import { Link } from 'react-router';
import { getAllPosts, getNeighbors, getPost } from '../lib/posts';
import { formatSpan, getAllProjects, getProject } from '../lib/projects';
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '../lib/site';
import { mdxComponents } from '../mdx/components';
import styles from './TermDoc.module.css';

const BANNER = [
  '██████   █████  ██    ██  █████  ███    ██',
  '██   ██ ██   ██  ██  ██  ██   ██ ████   ██',
  '██████  ███████   ████   ███████ ██ ██  ██',
  '██   ██ ██   ██    ██    ██   ██ ██  ██ ██',
  '██████  ██   ██    ██    ██   ██ ██   ████',
].join('\n');

function Heading({ children }: { children: string }) {
  return <p className={styles.heading}>── {children}</p>;
}

function Home() {
  const projects = getAllProjects();
  const featured = projects.filter((p) => p.section === 'featured');
  const current = featured.find((p) => p.status === 'active');
  const posts = getAllPosts();
  return (
    <div>
      <pre className={styles.banner} aria-hidden="true">
        {BANNER}
      </pre>
      <p>bayan mardon — software developer at TrekAI, BS Computer Science at Georgia Tech (May 2028).</p>
      <p>
        work <Link to="/experience">software developer, TrekAI</Link>
        {current && (
          <>
            {' · '}now <Link to={`/projects/${current.slug}`}>{current.title}</Link>
          </>
        )}
        {' · '}
        <Link to="/projects">{projects.length} projects</Link>
        {' · '}
        <Link to="/blog">{posts.length === 0 ? 'blog (empty for now)' : `${posts.length} blog posts`}</Link>
        {' · '}
        <a href={GITHUB} rel="noopener noreferrer">
          github.com/MardonBa
        </a>
        {' · '}
        <a href={RESUME} download="Bayan-Mardon-Resume.pdf">
          resume (PDF)
        </a>
      </p>
      <Heading>featured projects</Heading>
      <ul className={styles.list}>
        {featured.map((p) => (
          <li key={p.slug}>
            <span className={styles.date}>{p.date}</span>{' '}
            <Link to={`/projects/${p.slug}`}>{p.title}</Link> <span className={styles[`status-${p.status}`]}>● {p.status}</span>
            <br />
            <span className={styles.summary}>{p.summary}</span>
          </li>
        ))}
      </ul>
      <p className={styles.dim}>Type ls to list everything, cd projects to see all of it, or ui for the regular version.</p>
    </div>
  );
}

function Projects() {
  const projects = getAllProjects();
  const groups: [string, typeof projects][] = [
    ['featured', projects.filter((p) => p.section === 'featured')],
    ['research in progress', projects.filter((p) => p.section === 'research')],
    ['everything else', projects.filter((p) => p.section === 'more')],
  ];
  return (
    <div>
      <p>
        ~/projects — {projects.length} entries{projects[0] && ` · latest ${projects[0].date}`}
      </p>
      {groups
        .filter(([, list]) => list.length > 0)
        .map(([label, list]) => (
          <div key={label}>
            <Heading>{label}</Heading>
            <ul className={styles.list}>
              {list.map((p) => (
                <li key={p.slug}>
                  <span className={styles.date}>{p.date}</span>{' '}
                  <Link to={`/projects/${p.slug}`}>{p.title}/</Link> <span className={styles[`status-${p.status}`]}>● {p.status}</span>
                  {p.award && <span> ★ {p.award}</span>}
                  <br />
                  <span className={styles.summary}>{p.summary}</span>
                  {p.metric && (
                    <>
                      <br />
                      <span>
                        {p.metric.value} — {p.metric.label}
                      </span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  );
}

function Project({ slug }: { slug: string }) {
  const project = getProject(slug);
  const body = useMemo(() => (project ? <project.Content components={mdxComponents} /> : null), [project]);
  if (!project) return <NotFound path={`/projects/${slug}`} />;
  return (
    <div>
      <p>
        <Link to="/projects">← ~/projects</Link> / {project.slug}
      </p>
      <p className={styles.title}>{project.title}</p>
      <p>{project.summary}</p>
      <p className={styles.dim}>
        <span className={styles[`status-${project.status}`]}>● {project.status}</span>
        {project.award && <> · ★ {project.award}</>}
        {project.metric && (
          <>
            {' · '}
            {project.metric.value} {project.metric.label}
          </>
        )}
      </p>
      <p className={styles.dim}>
        {formatSpan(project)} · {project.role} · {project.team.length > 0 ? `with ${project.team.join(', ')}` : 'solo'}
        {project.context && <> · {project.context}</>}
      </p>
      <p className={styles.dim}>stack: {project.stack.join(' · ')}</p>
      {project.links.length > 0 && (
        <p>
          links:{' '}
          {project.links.map((l, i) => (
            <span key={l.href}>
              {i > 0 && ' · '}
              {l.href.startsWith('/') ? <Link to={l.href}>{l.label}</Link> : <a href={l.href} rel="noopener noreferrer">{l.label}</a>}
            </span>
          ))}
        </p>
      )}
      {project.cover && <img src={project.cover.src} alt={project.cover.alt} width={project.cover.width} height={project.cover.height} className={styles.cover} />}
      <div className={styles.body}>{body}</div>
      <p className={styles.dim}>— bayan · EOF</p>
    </div>
  );
}

function Blog() {
  const posts = getAllPosts();
  return (
    <div>
      <p>
        ~/blog — {posts.length} entries{posts[0] && ` · latest ${posts[0].date}`}
      </p>
      {posts.length === 0 ? (
        <p>The blog is empty for now.</p>
      ) : (
        <ul className={styles.list}>
          {posts.map((p) => (
            <li key={p.slug}>
              <span className={styles.date}>{p.date}</span> <Link to={`/blog/${p.slug}`}>{p.title}</Link>{' '}
              <span className={styles.dim}>{p.readingTime} min</span>
              <br />
              <span className={styles.summary}>{p.summary}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Post({ slug }: { slug: string }) {
  const post = getPost(slug);
  const body = useMemo(() => (post ? <post.Content components={mdxComponents} /> : null), [post]);
  if (!post) return <NotFound path={`/blog/${slug}`} />;
  const { newer, older } = getNeighbors(getAllPosts(), slug);
  return (
    <div>
      <p>
        <Link to="/blog">← ~/blog</Link> / {post.slug}
      </p>
      <p className={styles.title}>{post.title}</p>
      <p>{post.summary}</p>
      <p className={styles.dim}>
        {post.date} · {post.readingTime} min{post.updated && <> · updated {post.updated}</>}
        {post.tags.length > 0 && <> · {post.tags.join(' · ')}</>}
      </p>
      <div className={styles.body}>{body}</div>
      <p className={styles.dim}>
        — bayan
        {post.related && (
          <>
            {' · related: '}
            {post.related.href.startsWith('/') ? <Link to={post.related.href}>{post.related.label}</Link> : <a href={post.related.href}>{post.related.label}</a>}
          </>
        )}{' '}
        · EOF
      </p>
      {(newer || older) && (
        <p>
          {newer && (
            <>
              newer → <Link to={`/blog/${newer.slug}`}>{newer.title}</Link>
            </>
          )}
          {newer && older && ' · '}
          {older && (
            <>
              ← older <Link to={`/blog/${older.slug}`}>{older.title}</Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}

function Experience() {
  return (
    <div>
      <p className={styles.title}>~/experience</p>
      <p>
        <a href={RESUME} download="Bayan-Mardon-Resume.pdf">
          ↓ download my resume (PDF)
        </a>
      </p>
      <Heading>Software Developer, TrekAI · Jun 2025 → now · remote</Heading>
      <p>
        I built TrekVideo, which generates narrated, animated lesson videos for teachers. It takes a lesson from storyboard to finished
        video, with the animation timed to the narration.
      </p>
      <ul className={styles.list}>
        <li>storyboard — plan the lesson, scene by scene</li>
        <li>narrate — text to speech</li>
        <li>animate — SVG scenes, run in a sandbox</li>
        <li>sync — visuals timed to the voice</li>
        <li>caption — on-screen text</li>
      </ul>
      <ul className={styles.list}>
        <li>The generated animation is sandboxed. Scenes are SVG animations that run isolated from the rest of the app.</li>
        <li>It's multi-tenant. One system serves many organizations, with sign-in through Keycloak.</li>
        <li>It's built for teachers, with an interface inside the learning management system.</li>
      </ul>
      <Heading>also at TrekAI</Heading>
      <ul className={styles.list}>
        <li>Image generation in chat, with 3x lower latency. I shipped Gemini image generation in LangChain.</li>
        <li>
          Releases across about 10 services. I led the CI/CD migration for TrekCAP: reusable GitHub Actions, release gates that protect
          proprietary code, and a test of the whole stack before anything deploys.
        </li>
      </ul>
      <Heading>Data Entry Intern, TrekAI · Mar 2025 → Jun 2025</Heading>
      <ul className={styles.list}>
        <li>
          3 hours down to 60 seconds. I automated PDF, text and webpage parsing in Python, and cleaned text data for fine-tuning language
          models.
        </li>
      </ul>
      <Heading>education</Heading>
      <p>BS Computer Science, Georgia Tech · expected May 2028</p>
    </div>
  );
}

function Contact() {
  return (
    <div>
      <p className={styles.title}>~/contact</p>
      <p>
        email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <br />
        linkedin{' '}
        <a href={LINKEDIN} rel="noopener noreferrer">
          {LINKEDIN.replace('https://www.', '')}
        </a>
        <br />
        github{' '}
        <a href={GITHUB} rel="noopener noreferrer">
          {GITHUB.replace('https://', '')}
        </a>
        <br />
        resume{' '}
        <a href={RESUME} download="Bayan-Mardon-Resume.pdf">
          download PDF
        </a>
      </p>
    </div>
  );
}

function NotFound({ path }: { path: string }) {
  return (
    <div>
      <p>404: no such file or directory: {path}</p>
      <p>
        Type <Link to="/">home</Link>, ls, or help to see what works.
      </p>
    </div>
  );
}

/** The terminal-only rendering of the page at `path`: the same information, as plain text. */
export function TermDoc({ path }: { path: string }) {
  const segments = path.split('/').filter(Boolean);
  if (segments.length === 0) return <Home />;
  if (segments[0] === 'projects') return segments[1] ? <Project slug={segments[1]} /> : <Projects />;
  if (segments[0] === 'blog') return segments[1] ? <Post slug={segments[1]} /> : <Blog />;
  if (segments[0] === 'experience') return <Experience />;
  if (segments[0] === 'contact') return <Contact />;
  return <NotFound path={path} />;
}
