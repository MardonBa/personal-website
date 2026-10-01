import { useEffect, useState } from 'react';

/**
 * Returns the id of the section the reader is in: the last heading whose top
 * has crossed the line 30% down the viewport, or undefined before the first.
 */
export function useScrollSpy(ids: string[]): string | undefined {
  const [active, setActive] = useState<string>();
  const key = ids.join('|');

  useEffect(() => {
    const headings = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    // The root spans from far above the page down to the 30% line, so a
    // heading is "passed" exactly when it intersects. This also catches
    // instant anchor jumps that skip over a narrow band.
    const passed = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) passed.add(entry.target);
          else passed.delete(entry.target);
        }
        setActive(headings.filter((h) => passed.has(h)).at(-1)?.id);
      },
      { rootMargin: '100000px 0px -70% 0px' },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [key]);

  return active;
}
