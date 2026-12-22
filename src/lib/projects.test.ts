import { describe, expect, it } from 'vitest';
import { formatSpan, parseProjectFrontmatter } from './projects';

describe('parseProjectFrontmatter', () => {
  const base = {
    title: 'T',
    summary: 'S',
    date: '2026-11-07',
    section: 'featured',
    status: 'shipped',
    role: 'R',
    stack: ['python'],
  };

  it('accepts minimal frontmatter and fills defaults', () => {
    expect(parseProjectFrontmatter(base, 'x.mdx')).toMatchObject({ team: [], links: [], end: undefined, cover: undefined });
    expect(parseProjectFrontmatter({ ...base, date: new Date('2026-11-07') }, 'x.mdx').date).toBe('2026-11-07');
  });
  it('accepts a month when the day is unknown', () => {
    expect(parseProjectFrontmatter({ ...base, date: '2026-11' }, 'x.mdx').date).toBe('2026-11');
    expect(() => parseProjectFrontmatter({ ...base, date: '2026-13' }, 'x.mdx')).toThrow(/`date`/);
  });
  it('rejects unknown sections and statuses', () => {
    expect(() => parseProjectFrontmatter({ ...base, section: 'archive' }, 'x.mdx')).toThrow(/x\.mdx: `section`/);
    expect(() => parseProjectFrontmatter({ ...base, status: 'done' }, 'x.mdx')).toThrow(/`status`/);
  });
  it('rejects an end before the start, an empty stack and malformed links', () => {
    expect(() => parseProjectFrontmatter({ ...base, end: '2026-11-01' }, 'x.mdx')).toThrow(/`end` is before/);
    expect(() => parseProjectFrontmatter({ ...base, stack: [] }, 'x.mdx')).toThrow(/`stack`/);
    expect(() => parseProjectFrontmatter({ ...base, links: [{ label: 'repo' }] }, 'x.mdx')).toThrow(/`links`/);
  });
  it('requires all cover fields', () => {
    expect(() => parseProjectFrontmatter({ ...base, cover: { src: '/a.jpg', alt: '' } }, 'x.mdx')).toThrow(/`cover`/);
  });
});

describe('formatSpan', () => {
  it('shows ranges, ongoing work and single days', () => {
    expect(formatSpan({ date: '2026-11-07', end: '2026-11-08', status: 'shipped' })).toBe('2026-11-07 → 2026-11-08');
    expect(formatSpan({ date: '2026-10-02', status: 'active' })).toBe('2026-10-02 → now');
    expect(formatSpan({ date: '2026-11-07', end: '2026-11-07', status: 'shipped' })).toBe('2026-11-07');
  });
});
