/// <reference types="vitest/config" />
import mdx from '@mdx-js/rollup';
import rehypeShiki from '@shikijs/rehype';
import react from '@vitejs/plugin-react';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import { defineConfig } from 'vite';
import remarkPostMeta from './plugins/remark-post-meta.ts';
import { shikiOptions } from './plugins/shiki.ts';

export default defineConfig({
  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkFrontmatter, [remarkMdxFrontmatter, { name: 'frontmatter' }], remarkPostMeta],
        rehypePlugins: [[rehypeShiki, shikiOptions]],
      }),
    },
    react({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
  ],
  test: {
    include: ['src/**/*.test.ts', 'plugins/**/*.test.ts'],
  },
});
