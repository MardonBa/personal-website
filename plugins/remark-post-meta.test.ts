import { compile } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { describe, expect, it } from 'vitest';
import remarkPostMeta, { readingMinutes } from './remark-post-meta.ts';

async function compileMdx(source: string) {
  return String(await compile(source, { remarkPlugins: [remarkFrontmatter, remarkPostMeta] }));
}

describe('readingMinutes', () => {
  it('rounds up at 230 wpm with a 1 minute floor', () => {
    expect(readingMinutes(0)).toBe(1);
    expect(readingMinutes(230)).toBe(1);
    expect(readingMinutes(231)).toBe(2);
    expect(readingMinutes(3220)).toBe(14);
  });
});

describe('remarkPostMeta', () => {
  it('exports a toc of ## headings with slug ids and zero-padded indices', async () => {
    const out = await compileMdx('# Title\n\n## The Setup\n\n### detail\n\n## What would change my mind?\n\n## The Setup\n');
    expect(out).toMatch(/export const toc = \[/);
    expect(out).toContain('"the-setup"');
    expect(out).toContain('"what-would-change-my-mind"');
    expect(out).toContain('"the-setup-1"');
    expect(out).toContain('"03"');
    expect(out).not.toMatch(/label: "detail"/);
    expect(out).toContain('"data-index": "01"');
    expect(out).toContain('id: "detail"');
  });

  it('counts prose words but not code blocks or frontmatter', async () => {
    const prose = Array.from({ length: 231 }, () => 'word').join(' ');
    const code = Array.from({ length: 1000 }, () => 'tok').join(' ');
    const out = await compileMdx(`---\ntitle: ${code}\n---\n\n${prose}\n\n\`\`\`\n${code}\n\`\`\`\n`);
    expect(out).toContain('export const readingTime = 2');
  });
});

describe('drop cap', () => {
  it('wraps only the first letter of the first paragraph', async () => {
    const out = await compileMdx('# Title\n\nI’m here.\n\nSecond.\n');
    expect(out).toMatch(/className: "drop-cap",\s*children: "I"/);
    expect(out).toContain('"’m here."');
    expect(out.match(/drop-cap/g)).toHaveLength(1);
  });
});
