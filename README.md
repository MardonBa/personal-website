# personal-website

Bayan's personal site: a dark terminal/console aesthetic with an amber accent and a German rail "departure board" motif on the blog. Built with React 19, Vite, TypeScript and React Router. Blog posts are MDX files, syntax-highlighted with Shiki at build time.

Everything works by clicking or by typing. A shell is docked at the bottom of every page: `cd projects` goes to the projects page, and clicking a link logs the `cd` it amounts to.

## Requirements

- Node.js 22 or newer
- npm

## Run it

```bash
npm install
```

Start the dev server at http://localhost:5173 (pass `-- --port <n>` to use a different port):

```bash
npm run dev
```

Other scripts:

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run build`     | Type-check, then build to `dist/`              |
| `npm run preview`   | Serve the production build locally             |
| `npm run typecheck` | Type-check only                                |
| `npm test`          | Run the unit tests (Vitest)                    |

## Writing a post

Add `src/content/posts/<slug>.mdx`. The filename becomes the URL: `/blog/<slug>`.

````mdx
---
title: Pre-registering an interpretability study
summary: One-line subtitle shown under the title.
date: 2026-09-14
updated: 2026-09-21                 # optional
tags: [interp, nanoclaw]
pinned: true                        # optional, shows ◆ PINNED
series: { index: 9, total: 12 }     # optional, shows "month 09 / 12"
related: { label: ~/projects/nanoclaw, href: /projects/nanoclaw }  # optional
---

First paragraph gets the drop cap automatically.

## the setup

```python title="train/stages.py"
stages = ["sft", "dpo", "rlvr"]
```

<Hypotheses>
1. First claim.
2. Second claim.
</Hypotheses>

<Note>Something worth calling out.</Note>

<Figure src="/blog/my-post/chart.svg" num={1} caption="What the figure shows." alt="Describe the image." />
````

- Each `##` heading is numbered (`01 · the setup`), gets a slug ID, and appears in the table of contents.
- Read time is computed from the word count at 230 wpm. Code blocks aren't counted. Don't put it in frontmatter.
- Put post images in `public/blog/<slug>/`. `Figure` defaults to 1280×720 (16:9); pass `width`/`height` if yours differ.
- Frontmatter is validated when the site loads; a missing or malformed field throws an error naming the file.

There are no posts yet, so `/blog` says it's empty. It switches to the list once you add one. For a sample that uses every component, run `git show dc77268:src/content/posts/pre-registering-interp.mdx`.

## Adding a project

Add `src/content/projects/<slug>.mdx`. The fields are documented on `ProjectFrontmatter` in `src/lib/projects.ts`. `section` decides where it appears: `featured` (tiles, also on the home page), `research` or `more` (rows).

## The resume

Replace `public/bayan-mardon-resume.pdf` to update it. Every link and the `resume` command use that file. Leave the phone number out, since the file is public.

## The terminal

Commands: `ls`, `cd`, `open` / `cat` / `less`, `find` / `grep`, `repo`, `resume`, `back`, `pwd`, `whoami`, `history`, `clear`, `help`. Tab completes and the arrow keys recall history.

- `src/lib/terminal.ts` is the shell itself: path resolution, commands and completion, with no DOM code. Add a command in `run`, then list it in `COMMANDS` and `HELP`.
- `src/lib/site.ts` builds the file tree from the posts and projects, so new content is reachable without extra work.
- `src/components/Terminal.tsx` renders the dock and does the navigation.

## Project layout

```
plugins/
  remark-post-meta.ts   heading IDs, section numbers, TOC, read time, drop cap
  shiki.ts              code theme built from the CSS design tokens
src/
  components/           SiteHeader, PageShell, Terminal (shared by all pages)
  content/posts/        MDX posts
  content/projects/     MDX projects
  lib/                  posts, projects, the shell and its file tree, reading progress, scroll-spy
  mdx/                  components available in MDX (code blocks, Note, Figure, Hypotheses)
  pages/                one file per page
  styles/global.css     design tokens and base styles
```

Colors, fonts and spacing are CSS custom properties in `src/styles/global.css`. The code theme reads the same variables, so changing a token there updates everything. The scanline texture is toggled by the `scanlines` class on `<html>` in `index.html`.

## Deploying

`npm run build` outputs a static single-page app to `dist/`. The host must rewrite unknown paths to `index.html` so routes like `/blog/<slug>` work on reload. `vercel.json` does this on Vercel.

Page titles and Open Graph tags are added by JavaScript after the page loads. Search engines and link previews that don't run JavaScript won't see them unless the site is prerendered.
