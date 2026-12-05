import type { Posture } from './posture';

/**
 * BEFORE expo-hinge: there was no hinge API in Expo, so apps guessed the
 * posture from the window size (or wrote their own native module on top of
 * Jetpack WindowManager, with nothing on iOS).
 *
 * The guess is wrong in common cases: a normal phone looks "closed", a
 * tablet in split view looks "closed", and it can never see "tabletop"
 * because a half-open device has the same window size as a flat one.
 */
export function guessPostureFromWindow(width: number): Posture {
  return width < 600 ? 'closed' : 'flat';
}
