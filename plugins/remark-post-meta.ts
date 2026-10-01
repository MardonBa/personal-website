import GithubSlugger from 'github-slugger';
import { valueToEstree } from 'estree-util-value-to-estree';
import { toString } from 'mdast-util-to-string';
import type { Root } from 'mdast';
import type { Plugin } from 'unified';
import { define } from 'unist-util-mdx-define';
import { visit } from 'unist-util-visit';

export const WORDS_PER_MINUTE = 230;

export interface TocEntry {
  id: string;
  label: string;
  /** Zero-padded section index, e.g. "01". */
  index: string;
}

/** Counts prose words. Code blocks and frontmatter are skipped; inline code counts. */
export function countWords(tree: Root): number {
  let words = 0;
  visit(tree, (node) => {
    if (node.type === 'text' || node.type === 'inlineCode') {
      words += node.value.split(/\s+/).filter(Boolean).length;
    }
  });
  return words;
}

export function readingMinutes(words: number): number {
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/**
 * Wraps the first letter of the first top-level paragraph in
 * `<span class="drop-cap">`. CSS ::first-letter would also grab trailing
 * punctuation ("I’" in "I’m"), which the design doesn't want.
 */
function markDropCap(tree: Root) {
  const first = tree.children.find((n) => n.type === 'paragraph');
  const text = first?.children[0];
  if (!first || text?.type !== 'text') return;
  const [letter] = text.value;
  if (!letter || !/\p{L}|\p{N}/u.test(letter)) return;
  first.children.splice(
    0,
    1,
    {
      type: 'emphasis',
      data: { hName: 'span', hProperties: { className: ['drop-cap'] } },
      children: [{ type: 'text', value: letter }],
    },
    { type: 'text', value: text.value.slice(letter.length) },
  );
}

/**
 * Gives every heading a slug id, numbers the `##` sections, and exports
 * `readingTime` (minutes) and `toc` (the `##` sections) from the MDX module.
 */
const remarkPostMeta: Plugin<[], Root> = () => (tree, file) => {
  const slugger = new GithubSlugger();
  const toc: TocEntry[] = [];

  visit(tree, 'heading', (node) => {
    const label = toString(node);
    const id = slugger.slug(label);
    const hProperties: Record<string, string> = { id };
    if (node.depth === 2) {
      const index = String(toc.length + 1).padStart(2, '0');
      hProperties['data-index'] = index;
      toc.push({ id, label, index });
    }
    node.data = { ...node.data, hProperties: { ...node.data?.hProperties, ...hProperties } };
  });

  markDropCap(tree);

  define(tree, file, {
    readingTime: valueToEstree(readingMinutes(countWords(tree))),
    toc: valueToEstree(toc),
  });
};

export default remarkPostMeta;
