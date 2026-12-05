import type { Hinge } from 'expo-hinge';

/**
 * What the app cares about, derived from the raw hinge.
 * - none: no hinge, API unavailable, or the window gets no hinge updates.
 * - closed: folded shut (or nearly).
 * - tabletop: half open, like a laptop or a tent on a counter.
 * - flat: fully open.
 */
export type Posture = 'none' | 'closed' | 'tabletop' | 'flat';

/**
 * Android never reports status 'closed' (no public API for it), so the
 * Expo docs say to treat a small angle as closed. 15° is our threshold.
 */
export const CLOSED_BELOW_DEGREES = 15;

export function toPosture(hinge: Hinge | null): Posture {
  if (hinge === null) return 'none';
  if (hinge.status === 'closed' || hinge.angle < CLOSED_BELOW_DEGREES) return 'closed';
  switch (hinge.status) {
    case 'partiallyOpen':
      return 'tabletop';
    case 'fullyOpen':
      return 'flat';
    case 'unknown':
      // Android: the window does not span the fold (e.g. outer screen).
      return 'none';
  }
}

export const postureLabel: Record<Posture, string> = {
  none: 'No hinge detected',
  closed: 'Folded shut',
  tabletop: 'Tabletop',
  flat: 'Open flat',
};
