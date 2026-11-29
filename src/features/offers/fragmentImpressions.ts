/**
 * Impression tracking with React 19.3 Fragment refs.
 *
 * A `<Fragment ref={cb}>` gives `cb` a FragmentInstance. On React Native (Fabric) that
 * instance can attach an IntersectionObserver to every host child of the fragment with
 * `observeUsing`, so we can watch a card WITHOUT adding a wrapper <View>.
 *
 * The types below are the small slice of the platform API we use. Keeping them narrow
 * lets tests pass plain fakes.
 */

export type IntersectionEntryLike = {
  readonly isIntersecting: boolean;
  readonly intersectionRatio: number;
};

export interface ObserverLike {
  disconnect(): void;
}

export type ObserverCtor = new (
  callback: (entries: readonly IntersectionEntryLike[]) => void,
  options?: { threshold?: number | number[] },
) => ObserverLike;

export interface ObservableFragment {
  observeUsing(observer: ObserverLike): void;
  unobserveUsing(observer: ObserverLike): void;
}

export type ImpressionOptions = {
  Observer: ObserverCtor | undefined;
  /** Share of the card that must be on screen, 0..1. */
  threshold: number;
  onSeen: () => void;
};

/** What a Fragment ref callback does: attach, and return a cleanup (React 19 ref cleanup). */
export type ObserveFragment = (fragment: unknown, options: ImpressionOptions) => (() => void) | undefined;

export function isObservableFragment(value: unknown): value is ObservableFragment {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<ObservableFragment>;
  return typeof candidate.observeUsing === 'function' && typeof candidate.unobserveUsing === 'function';
}

export function isImpression(entry: IntersectionEntryLike, threshold: number): boolean {
  return entry.isIntersecting && entry.intersectionRatio >= threshold;
}

/**
 * Watches all host children of a fragment and calls `onSeen` once, the first time
 * enough of them is visible. Returns undefined when the platform cannot observe
 * (no IntersectionObserver, or a renderer whose FragmentInstance has no observeUsing).
 */
export const observeImpression: ObserveFragment = (fragment, { Observer, threshold, onSeen }) => {
  if (!Observer || !isObservableFragment(fragment)) return undefined;

  let seen = false;
  const observer = new Observer(
    (entries) => {
      if (seen || !entries.some((entry) => isImpression(entry, threshold))) return;
      seen = true;
      onSeen();
    },
    { threshold },
  );
  fragment.observeUsing(observer);

  return () => {
    fragment.unobserveUsing(observer);
    observer.disconnect();
  };
};

/** The platform IntersectionObserver, if this runtime has one (RN 0.83+ with the flag on, or web). */
export function platformObserver(): ObserverCtor | undefined {
  const global = globalThis as { IntersectionObserver?: ObserverCtor };
  return global.IntersectionObserver;
}
