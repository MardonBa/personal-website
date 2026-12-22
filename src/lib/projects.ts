import type { MDXContent } from 'mdx/types';
import { toIsoDate } from './posts';

export const PROJECT_SECTIONS = ['featured', 'research', 'more'] as const;
export const PROJECT_STATUSES = ['shipped', 'active', 'wip', 'paused'] as const;

export type ProjectSection = (typeof PROJECT_SECTIONS)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectFrontmatter {
  title: string;
  summary: string;
  /** Start date, YYYY-MM-DD, or YYYY-MM when the day isn't known. Projects sort newest first by this. */
  date: string;
  /** End date; omit for ongoing work. */
  end?: string;
  section: ProjectSection;
  status: ProjectStatus;
  /** What you did, in a few words, e.g. "CAD analyst + appliance readout". */
  role: string;
  /** Collaborators other than you (names or a group). Omit or leave empty for solo work. */
  team: string[];
  /** Where it happened, e.g. "MakeCU 2026 hackathon". */
  context?: string;
  /** Prize won, e.g. "1st overall". */
  award?: string;
  stack: string[];
  /** One headline number for the tile and header. */
  metric?: { value: string; label: string };
  links: ProjectLink[];
  cover?: { src: string; alt: string; width: number; height: number };
}

export interface Project extends ProjectFrontmatter {
  slug: string;
  Content: MDXContent;
}

interface ProjectModule {
  frontmatter: unknown;
  default: MDXContent;
}

const modules = import.meta.glob<ProjectModule>('../content/projects/*.mdx', { eager: true });

const toProjectDate = (v: unknown) => (typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v) ? v : toIsoDate(v));

const isStringList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

export function parseProjectFrontmatter(raw: unknown, source: string): ProjectFrontmatter {
  const fail = (msg: string): never => {
    throw new Error(`${source}: ${msg}`);
  };
  if (!raw || typeof raw !== 'object') fail('missing frontmatter');
  const fm = raw as Record<string, unknown>;

  for (const key of ['title', 'summary', 'role'] as const) {
    if (typeof fm[key] !== 'string' || !fm[key]) fail(`\`${key}\` must be a non-empty string`);
  }
  const date = toProjectDate(fm.date) ?? fail('`date` must be YYYY-MM-DD or YYYY-MM');
  const end = fm.end == null ? undefined : (toIsoDate(fm.end) ?? fail('`end` must be YYYY-MM-DD'));
  if (end && end < date) fail('`end` is before `date`');

  if (!PROJECT_SECTIONS.includes(fm.section as ProjectSection)) fail(`\`section\` must be one of ${PROJECT_SECTIONS.join(', ')}`);
  if (!PROJECT_STATUSES.includes(fm.status as ProjectStatus)) fail(`\`status\` must be one of ${PROJECT_STATUSES.join(', ')}`);

  const team = fm.team ?? [];
  if (!isStringList(team)) fail('`team` must be a list of names');
  if (!isStringList(fm.stack) || fm.stack.length === 0) fail('`stack` must be a non-empty list of strings');

  const metric = fm.metric as ProjectFrontmatter['metric'] | undefined;
  if (metric != null && !(typeof metric.value === 'string' && typeof metric.label === 'string')) {
    fail('`metric` must be { value: string, label: string }');
  }

  const links = fm.links ?? [];
  if (!Array.isArray(links) || !links.every((l) => l && typeof l.label === 'string' && typeof l.href === 'string')) {
    fail('`links` must be a list of { label, href }');
  }

  const cover = fm.cover as ProjectFrontmatter['cover'] | undefined;
  if (
    cover != null &&
    !(typeof cover.src === 'string' && typeof cover.alt === 'string' && Number.isInteger(cover.width) && Number.isInteger(cover.height))
  ) {
    fail('`cover` must be { src, alt, width, height }');
  }

  return {
    title: fm.title as string,
    summary: fm.summary as string,
    date,
    end,
    section: fm.section as ProjectSection,
    status: fm.status as ProjectStatus,
    role: fm.role as string,
    team: team as string[],
    context: typeof fm.context === 'string' ? fm.context : undefined,
    award: typeof fm.award === 'string' ? fm.award : undefined,
    stack: fm.stack as string[],
    metric: metric ?? undefined,
    links: links as ProjectLink[],
    cover: cover ?? undefined,
  };
}

/** "2026-11-07 → 2026-11-08", "2026-10-02 → now", or one date for single-day work. */
export function formatSpan({ date, end, status }: Pick<ProjectFrontmatter, 'date' | 'end' | 'status'>): string {
  if (end) return end === date ? date : `${date} → ${end}`;
  return status === 'shipped' ? date : `${date} → now`;
}

const allProjects: Project[] = Object.entries(modules)
  .map(([path, mod]) => ({
    ...parseProjectFrontmatter(mod.frontmatter, path),
    slug: path.slice(path.lastIndexOf('/') + 1).replace(/\.mdx$/, ''),
    Content: mod.default,
  }))
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

/** All projects, newest start date first. */
export function getAllProjects(): Project[] {
  return allProjects;
}

export function getProject(slug: string): Project | undefined {
  return allProjects.find((p) => p.slug === slug);
}
