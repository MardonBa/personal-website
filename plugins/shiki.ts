import type { RehypeShikiOptions } from '@shikijs/rehype';
import type { ShikiTransformer, ThemeRegistration } from 'shiki';

/**
 * Code theme built from the site's design tokens. Colors are CSS variables,
 * so the palette in src/styles/tokens.css stays the single source of truth.
 */
export const consoleTheme: ThemeRegistration = {
  name: 'console',
  type: 'dark',
  colors: {
    'editor.foreground': 'var(--text)',
    'editor.background': 'var(--bg-sunk)',
  },
  tokenColors: [
    { settings: { foreground: 'var(--text)' } },
    {
      scope: ['comment', 'punctuation.definition.comment', 'string.quoted.docstring'],
      settings: { foreground: 'var(--dim)', fontStyle: 'italic' },
    },
    {
      scope: ['keyword', 'storage', 'storage.type', 'keyword.control', 'keyword.operator.logical', 'keyword.operator.word'],
      settings: { foreground: 'var(--accent)' },
    },
    {
      scope: ['string', 'punctuation.definition.string', 'string.template', 'markup.inline.raw'],
      settings: { foreground: 'var(--ok)' },
    },
    { scope: ['constant.numeric'], settings: { foreground: 'var(--num)' } },
  ],
};

/** Moves `title="…"` from the fence meta and the language onto <pre> as data attributes. */
const fenceMeta: ShikiTransformer = {
  name: 'fence-meta',
  pre(node) {
    const title = this.options.meta?.__raw?.match(/title=(?:"([^"]*)"|'([^']*)')/);
    if (title) node.properties['data-title'] = title[1] ?? title[2];
    node.properties['data-language'] = this.options.lang;
  },
};

export const shikiOptions: RehypeShikiOptions = {
  theme: consoleTheme,
  langs: ['python', 'typescript', 'tsx', 'javascript', 'bash', 'shell', 'json', 'yaml', 'toml', 'diff', 'mdx'],
  defaultLanguage: 'text',
  fallbackLanguage: 'text',
  transformers: [fenceMeta],
};
