import { getAllPosts } from './posts';
import { getAllProjects } from './projects';
import type { FsNode } from './terminal';

export const EMAIL = 'bmardon6@gatech.edu';
/** Served from public/. */
export const RESUME = '/bayan-mardon-resume.pdf';
export const LINKEDIN = 'https://www.linkedin.com/in/bayan-mardon';
export const GITHUB = 'https://github.com/MardonBa';

/** The shell's file tree, built from the same content as the pages. Order matches the nav. */
export const siteRoot: FsNode = {
  path: '/',
  name: '~',
  href: GITHUB,
  children: [
    {
      path: '/experience',
      name: 'experience',
      note: 'TrekAI: TrekVideo, applied AI and infrastructure',
      keywords: 'work job trekai trekvideo applied ai python typescript langchain tts svg keycloak docker terraform gcp github actions',
    },
    {
      path: '/blog',
      name: 'blog',
      children: getAllPosts().map((p) => ({
        path: `/blog/${p.slug}`,
        name: p.slug,
        date: p.date,
        note: p.title,
        keywords: `${p.summary} ${p.tags.join(' ')}`,
      })),
    },
    {
      path: '/projects',
      name: 'projects',
      href: GITHUB,
      children: getAllProjects().map((p) => ({
        path: `/projects/${p.slug}`,
        name: p.slug,
        date: p.date,
        note: p.summary,
        keywords: `${p.title} ${p.stack.join(' ')} ${p.status} ${p.context ?? ''} ${p.award ?? ''}`,
        href: p.links.find((l) => l.href.startsWith('https://github.com/'))?.href,
      })),
    },
    { path: '/contact', name: 'contact', note: 'email, linkedin and github', href: GITHUB },
  ],
};
