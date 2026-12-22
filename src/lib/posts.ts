import type { MDXContent } from 'mdx/types';

export interface PostFrontmatter {
  title: string;
  summary: string;
  date: string;
  updated?: string;
  tags: string[];
  pinned?: boolean;
  series?: { index: number; total: number };
  related?: { label: string; href: string };
}

export interface TocEntry {
  id: string;
  label: string;
  index: string;
}

export interface Post extends PostFrontmatter {
  slug: string;
  /** Minutes, from word count at 230 wpm (computed at build time). */
  readingTime: number;
  toc: TocEntry[];
  Content: MDXContent;
}

interface PostModule {
  frontmatter: unknown;
  readingTime: number;
  toc: TocEntry[];
  default: MDXContent;
}

const modules = import.meta.glob<PostModule>('../content/posts/*.mdx', { eager: true });

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function toIsoDate(value: unknown): string | undefined {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'string' && ISO_DATE.test(value)) return value;
  return undefined;
}

export function parseFrontmatter(raw: unknown, source: string): PostFrontmatter {
  const fail = (msg: string): never => {
    throw new Error(`${source}: ${msg}`);
  };
  if (!raw || typeof raw !== 'object') fail('missing frontmatter');
  const fm = raw as Record<string, unknown>;

  if (typeof fm.title !== 'string' || !fm.title) fail('`title` must be a non-empty string');
  if (typeof fm.summary !== 'string') fail('`summary` must be a string');
  const date = toIsoDate(fm.date) ?? fail('`date` must be YYYY-MM-DD');
  const updated = fm.updated == null ? undefined : (toIsoDate(fm.updated) ?? fail('`updated` must be YYYY-MM-DD'));
  if (!Array.isArray(fm.tags) || !fm.tags.every((t) => typeof t === 'string')) fail('`tags` must be a list of strings');

  const series = fm.series as PostFrontmatter['series'];
  if (series != null && !(Number.isInteger(series.index) && Number.isInteger(series.total))) {
    fail('`series` must be { index: number, total: number }');
  }
  const related = fm.related as PostFrontmatter['related'];
  if (related != null && !(typeof related.label === 'string' && typeof related.href === 'string')) {
    fail('`related` must be { label: string, href: string }');
  }

  return {
    title: fm.title as string,
    summary: fm.summary as string,
    date,
    updated,
    tags: fm.tags as string[],
    pinned: fm.pinned === true,
    series: series ?? undefined,
    related: related ?? undefined,
  };
}

function slugFromPath(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1).replace(/\.mdx$/, '');
}

const allPosts: Post[] = Object.entries(modules)
  .map(([path, mod]) => ({
    ...parseFrontmatter(mod.frontmatter, path),
    slug: slugFromPath(path),
    readingTime: mod.readingTime,
    toc: mod.toc,
    Content: mod.default,
  }))
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

/** All posts, newest first. */
export function getAllPosts(): Post[] {
  return allPosts;
}

export function getPost(slug: string): Post | undefined {
  return allPosts.find((p) => p.slug === slug);
}

/** Neighbours in a newest-first list: `newer` is the previous entry, `older` the next. */
export function getNeighbors<T extends { slug: string }>(posts: T[], slug: string): { newer?: T; older?: T } {
  const i = posts.findIndex((p) => p.slug === slug);
  if (i === -1) return {};
  return { newer: posts[i - 1], older: posts[i + 1] };
}
