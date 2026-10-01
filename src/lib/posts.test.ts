import { describe, expect, it } from 'vitest';
import { getNeighbors, parseFrontmatter } from './posts';
import { measureProgress } from './readingProgress';

describe('getNeighbors', () => {
  const posts = [{ slug: 'c' }, { slug: 'b' }, { slug: 'a' }]; // newest first

  it('links both ways in the middle', () => {
    expect(getNeighbors(posts, 'b')).toEqual({ newer: { slug: 'c' }, older: { slug: 'a' } });
  });
  it('has no newer for the newest post', () => {
    expect(getNeighbors(posts, 'c')).toEqual({ newer: undefined, older: { slug: 'b' } });
  });
  it('has no older for the oldest post', () => {
    expect(getNeighbors(posts, 'a')).toEqual({ newer: { slug: 'b' }, older: undefined });
  });
  it('handles a single post and unknown slugs', () => {
    expect(getNeighbors([{ slug: 'x' }], 'x')).toEqual({ newer: undefined, older: undefined });
    expect(getNeighbors(posts, 'zzz')).toEqual({});
  });
});

describe('parseFrontmatter', () => {
  const base = { title: 'T', summary: 'S', date: '2026-09-14', tags: ['a'] };

  it('accepts minimal frontmatter and Date values', () => {
    expect(parseFrontmatter(base, 'x.mdx')).toMatchObject({ title: 'T', date: '2026-09-14', pinned: false });
    expect(parseFrontmatter({ ...base, date: new Date('2026-09-14') }, 'x.mdx').date).toBe('2026-09-14');
  });
  it('rejects bad dates and series', () => {
    expect(() => parseFrontmatter({ ...base, date: '14.09.2026' }, 'x.mdx')).toThrow(/x\.mdx: `date`/);
    expect(() => parseFrontmatter({ ...base, series: { index: 9 } }, 'x.mdx')).toThrow(/series/);
  });
});

describe('measureProgress', () => {
  it('is 0 before the article top reaches the viewport top and 100 at the end', () => {
    expect(measureProgress({ top: 300, height: 3000 }, 1000)).toBe(0);
    expect(measureProgress({ top: -1000, height: 3000 }, 1000)).toBe(50);
    expect(measureProgress({ top: -2500, height: 3000 }, 1000)).toBe(100);
  });
  it('handles articles shorter than the viewport', () => {
    expect(measureProgress({ top: 200, height: 500 }, 1000)).toBe(0);
    expect(measureProgress({ top: -10, height: 500 }, 1000)).toBe(100);
  });
});
