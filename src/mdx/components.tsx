import type { MDXComponents } from 'mdx/types';
import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './components.module.css';

type DataProps = { 'data-index'?: string; 'data-title'?: string; 'data-language'?: string };

/** `##` heading; `data-index` and `id` come from plugins/remark-post-meta. */
function H2({ 'data-index': index, children, ...rest }: ComponentPropsWithoutRef<'h2'> & DataProps) {
  return (
    <h2 {...rest} className={styles.h2}>
      {index && `${index} · `}
      {children}
    </h2>
  );
}

/** Internal links go through the router; everything else is a plain anchor. */
function A({ href = '', ...rest }: ComponentPropsWithoutRef<'a'>) {
  if (href.startsWith('/')) return <Link to={href} {...rest} />;
  const external = /^https?:\/\//.test(href);
  return <a href={href} {...rest} {...(external ? { rel: 'noopener noreferrer' } : {})} />;
}

const COPIED_MS = 2000;

/** Shiki-highlighted code block with a filename bar and copy button. */
function CodeBlock({ 'data-title': title, 'data-language': lang, className, ...rest }: ComponentPropsWithoutRef<'pre'> & DataProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    const text = preRef.current?.textContent ?? '';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard unavailable (insecure context or denied): leave the label as is.
    }
  };

  const label = title ?? (lang && lang !== 'text' ? lang : undefined);

  return (
    <div className={styles.code}>
      <div className={styles.codeBar}>
        <span className={styles.codeTitle}>{label}</span>
        <button type="button" className={styles.copy} data-copied={copied || undefined} onClick={copy}>
          {copied ? 'copied ✓' : 'copy'}
          <span className="visually-hidden" aria-live="polite">
            {copied ? ' — code copied to clipboard' : ''}
          </span>
        </button>
      </div>
      <pre ref={preRef} {...rest} className={[className, styles.pre].filter(Boolean).join(' ')} />
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <aside aria-label="Note" className={styles.note}>
      <p className={styles.noteLabel} aria-hidden="true">
        NOTE
      </p>
      <div className={styles.noteBody}>{children}</div>
    </aside>
  );
}

export function Figure({
  src,
  caption,
  num,
  alt,
  width = 1280,
  height = 720,
}: {
  src: string;
  caption: string;
  num?: number;
  /** Defaults to the caption. Pass "" for purely decorative images. */
  alt?: string;
  width?: number;
  height?: number;
}) {
  const label = num != null ? `FIG. ${String(num).padStart(2, '0')} — ` : '';
  return (
    <figure className={styles.figure}>
      <img src={src} alt={alt ?? caption} width={width} height={height} loading="lazy" decoding="async" className={styles.figureImg} />
      <figcaption className={styles.figcaption}>
        {label}
        {caption}
      </figcaption>
    </figure>
  );
}

/** Wrap a Markdown ordered list; items are labelled H1, H2, … */
export function Hypotheses({ children }: { children: ReactNode }) {
  return <div className={styles.hypotheses}>{children}</div>;
}

export const mdxComponents: MDXComponents = {
  h2: H2,
  a: A,
  pre: CodeBlock,
  Note,
  Figure,
  Hypotheses,
};
