declare module '*.mdx' {
  import type { MDXProps } from 'mdx/types';
  import type { JSX } from 'react';

  export const frontmatter: unknown;
  export const readingTime: number;
  export const toc: { id: string; label: string; index: string }[];
  export default function MDXContent(props: MDXProps): JSX.Element;
}
