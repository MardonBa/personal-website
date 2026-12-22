import { useEffect, useSyncExternalStore, type RefObject } from 'react';

/** App-wide, so the status bar can show progress without living inside the post page. Null when nothing is tracked. */
let value: number | null = null;
const listeners = new Set<() => void>();

function setProgress(next: number | null) {
  if (next === value) return;
  value = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getProgress = () => value;

/** Percentage (0–100) of `target` scrolled through: 0 when its top reaches the viewport top, 100 when its bottom reaches the viewport bottom. */
export function measureProgress(rect: { top: number; height: number }, viewportHeight: number): number {
  const scrollable = rect.height - viewportHeight;
  if (scrollable <= 0) return rect.top <= 0 ? 100 : 0;
  return Math.round(Math.min(1, Math.max(0, -rect.top / scrollable)) * 100);
}

/** Tracks reading progress through `target` while the calling component is mounted, without re-rendering it on scroll. */
export function useTrackReading(target: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = target.current;
      if (el) setProgress(measureProgress(el.getBoundingClientRect(), window.innerHeight));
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
      setProgress(null);
    };
  }, [target]);
}

/** Current reading progress (0–100), or null when no article is being tracked. */
export function useReadingProgress(): number | null {
  return useSyncExternalStore(subscribe, getProgress, getProgress);
}
