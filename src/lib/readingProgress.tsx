import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode, type RefObject } from 'react';

interface ProgressStore {
  get: () => number;
  set: (value: number) => void;
  subscribe: (listener: () => void) => () => void;
}

function createProgressStore(): ProgressStore {
  let value = 0;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next) {
      if (next === value) return;
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const ProgressContext = createContext<ProgressStore | null>(null);

/** Percentage (0–100) of `target` scrolled through: 0 when its top reaches the viewport top, 100 when its bottom reaches the viewport bottom. */
export function measureProgress(rect: { top: number; height: number }, viewportHeight: number): number {
  const scrollable = rect.height - viewportHeight;
  if (scrollable <= 0) return rect.top <= 0 ? 100 : 0;
  return Math.round(Math.min(1, Math.max(0, -rect.top / scrollable)) * 100);
}

/**
 * Tracks reading progress through `target` and exposes it to any
 * descendant via `useReadingProgress()` — without re-rendering the provider's
 * subtree on scroll.
 */
export function ReadingProgressProvider({ target, children }: { target: RefObject<HTMLElement | null>; children: ReactNode }) {
  const [store] = useState(createProgressStore);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = target.current;
      if (el) store.set(measureProgress(el.getBoundingClientRect(), window.innerHeight));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    if (target.current) ro.observe(target.current);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, [store, target]);

  return <ProgressContext.Provider value={store}>{children}</ProgressContext.Provider>;
}

const noopSubscribe = () => () => {};
const nullValue = () => null;

/** Current reading progress (0–100), or null outside a ReadingProgressProvider. */
export function useReadingProgress(): number | null {
  const store = useContext(ProgressContext);
  return useSyncExternalStore(store?.subscribe ?? noopSubscribe, store?.get ?? nullValue, store?.get ?? nullValue);
}
