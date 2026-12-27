import { describe, expect, it } from 'vitest';
import { complete, displayPath, parentPath, resolvePath, run, type FsNode, type ShellContext } from './terminal';

const root: FsNode = {
  path: '/',
  name: '~',
  children: [
    { path: '/blog', name: 'blog', children: [{ path: '/blog/topk-sae', name: 'topk-sae', note: 'Dead features', keywords: 'interp' }] },
    {
      path: '/projects',
      name: 'projects',
      children: [
        { path: '/projects/chess', name: 'chess', note: 'Bitboards', keywords: 'c++ next.js', href: 'https://example.com/chess' },
        { path: '/projects/chess-bot', name: 'chess-bot', note: 'Pygame board', keywords: 'python' },
        { path: '/projects/pi-video', name: 'pi-video', note: 'Camera capture', keywords: 'c v4l2' },
      ],
    },
    { path: '/contact', name: 'contact' },
  ],
};
const ctx = (cwd = '/', extra: Partial<ShellContext> = {}): ShellContext => ({ root, cwd, history: [], ...extra });
const to = (line: string, cwd?: string, extra?: Partial<ShellContext>) => run(line, ctx(cwd, extra)).to;

describe('navigation', () => {
  it('cds by relative, absolute and home paths', () => {
    expect(to('cd projects')).toBe('/projects');
    expect(to('cd projects/')).toBe('/projects');
    expect(to('cd chess', '/projects')).toBe('/projects/chess');
    expect(to('cd ../blog', '/projects')).toBe('/blog');
    expect(to('cd ~/projects/chess', '/blog')).toBe('/projects/chess');
    expect(to('cd /contact', '/blog')).toBe('/contact');
    expect(to('cd', '/blog')).toBe('/');
    expect(to('cd ~', '/blog')).toBe('/');
  });
  it('goes up, and stops at home', () => {
    expect(to('cd ..', '/projects/chess')).toBe('/projects');
    expect(to('cd ../..', '/projects/chess')).toBe('/');
    expect(to('cd ../../../..', '/projects')).toBe('/');
    expect(to('back', '/blog/topk-sae')).toBe('/blog');
    expect(to('q', '/')).toBe('/');
  });
  it('supports cd - only when there is somewhere to return to', () => {
    expect(to('cd -', '/blog', { previous: '/projects' })).toBe('/projects');
    expect(run('cd -', ctx()).blocks[0]).toMatchObject({ kind: 'error' });
  });
  it('finds posts and projects by bare name from any page', () => {
    expect(to('open pi-video', '/blog')).toBe('/projects/pi-video');
    expect(to('cat topk-sae.mdx', '/projects')).toBe('/blog/topk-sae');
    expect(to('cd blog', '/projects/chess')).toBe('/blog');
    expect(to('cd projects/chess', '/blog')).toBe('/projects/chess');
    expect(to('CD Projects')).toBe('/projects');
  });
  it('opens a README as its project', () => {
    expect(to('cat README.md', '/projects/chess')).toBe('/projects/chess');
  });
  it('accepts bare page names and window numbers', () => {
    expect(to('projects')).toBe('/projects');
    expect(to('home', '/blog')).toBe('/');
    expect(to('..', '/projects/chess')).toBe('/projects');
    expect(to('0', '/blog')).toBe('/');
    expect(to('2')).toBe('/projects');
    expect(to('9')).toBeUndefined();
  });
  it('does not guess for explicit paths that do not exist', () => {
    expect(resolvePath(root, '/', '~/chess')).toBeUndefined();
    expect(resolvePath(root, '/', '~chess')).toBeUndefined();
  });
});

describe('output', () => {
  it('lists the current directory or a target', () => {
    expect(run('ls', ctx()).blocks).toMatchObject([
      { kind: 'entries', long: false, entries: [{ name: 'blog/' }, { name: 'projects/' }, { name: 'contact', to: '/contact' }] },
    ]);
    expect(run('ls -la projects', ctx()).blocks).toMatchObject([{ long: true, entries: [{ name: 'chess' }, {}, {}] }]);
    expect(run('ls', ctx('/projects/chess')).blocks).toMatchObject([{ entries: [{ name: 'README.md' }] }]);
  });
  it('says when a directory is empty', () => {
    const empty: FsNode = { path: '/', name: '~', children: [{ path: '/blog', name: 'blog', children: [] }] };
    expect(run('ls blog', { root: empty, cwd: '/', history: [] }).blocks).toEqual([{ kind: 'text', text: '~/blog is empty' }]);
  });
  it('reports a missing path, with suggestions', () => {
    const { blocks, to: target } = run('cd ches', ctx());
    expect(target).toBeUndefined();
    expect(blocks[0]).toEqual({ kind: 'error', text: 'cd: no such file or directory: ches' });
    expect(blocks[2]).toMatchObject({ entries: [{ name: 'chess' }, { name: 'chess-bot' }] });
    expect(run('ls', ctx('/nope')).blocks[0]).toMatchObject({ kind: 'error' });
  });
  it('finds by stack and requires every term', () => {
    expect(run('find python', ctx()).blocks).toMatchObject([{ entries: [{ name: 'chess-bot' }] }]);
    expect(run('grep "camera v4l2"', ctx()).blocks).toMatchObject([{ entries: [{ name: 'pi-video' }] }]);
    expect(run('find rust', ctx()).blocks).toMatchObject([{ kind: 'text' }]);
  });
  it('opens repos only where one is linked', () => {
    expect(run('repo', ctx('/projects/chess')).external).toBe('https://example.com/chess');
    expect(run('repo chess', ctx()).external).toBe('https://example.com/chess');
    expect(run('repo', ctx('/projects/pi-video')).external).toBeUndefined();
  });
  it('opens the resume', () => {
    expect(run('resume', ctx('/', { resume: '/r.pdf' })).external).toBe('/r.pdf');
    expect(run('resume', ctx()).external).toBeUndefined();
  });
  it('handles unknown commands, blanks and clear', () => {
    expect(run('vim', ctx()).blocks[0]).toMatchObject({ kind: 'error' });
    expect(run('   ', ctx()).blocks).toEqual([]);
    expect(run('clear', ctx()).clear).toBe(true);
  });
  it('help lists the root pages, and notes projects work by name', () => {
    const { blocks } = run('help', ctx());
    expect(blocks[0]).toEqual({ kind: 'help' });
    expect(blocks[1]).toEqual({ kind: 'text', text: 'from ~ you can cd to:' });
    expect(blocks[2]).toMatchObject({
      kind: 'entries',
      entries: [{ name: 'blog/' }, { name: 'projects/' }, { name: 'contact' }],
    });
    expect(blocks[3]).toMatchObject({ kind: 'text', text: expect.stringContaining('cd into any project') });
  });
  it('switches between the terminal-only and regular versions', () => {
    expect(run('term', ctx()).mode).toBe('term');
    expect(run('ui', ctx()).mode).toBe('ui');
    expect(run('gui', ctx()).mode).toBe('ui');
    expect(complete('te', ctx()).value).toBe('term ');
  });
});

describe('complete', () => {
  it('completes commands and paths', () => {
    expect(complete('hel', ctx()).value).toBe('help ');
    expect(complete('cd pro', ctx()).value).toBe('cd projects/');
    expect(complete('cd projects/pi', ctx()).value).toBe('cd projects/pi-video');
    expect(complete('cd ~/projects/pi', ctx('/blog')).value).toBe('cd ~/projects/pi-video');
    expect(complete('cd ~', ctx()).value).toBe('cd ~/');
  });
  it('stops at the common prefix and lists what is left', () => {
    expect(complete('open ch', ctx())).toEqual({ value: 'open chess', candidates: ['chess', 'chess-bot'] });
  });
  it('leaves the line alone when nothing fits', () => {
    expect(complete('cd zzz', ctx())).toEqual({ value: 'cd zzz', candidates: [] });
    expect(complete('find py', ctx())).toEqual({ value: 'find py', candidates: [] });
    expect(complete('', ctx()).candidates).toEqual([]);
  });
});

it('formats paths', () => {
  expect(displayPath('/')).toBe('~');
  expect(displayPath('/projects/chess/')).toBe('~/projects/chess');
  expect(parentPath('/projects')).toBe('/');
});
