/**
 * BEFORE: the pre-Fragment-ref way to know if a card in a ScrollView is visible.
 * Each card needs a wrapper <View onLayout> to record its frame, and the screen
 * must re-run this maths on every onScroll event (JS thread, ~60 times a second).
 * Kept here only to compare with fragmentImpressions.ts.
 */
export type Frame = { y: number; height: number };

export function visibleRatio(frame: Frame, scrollY: number, viewportHeight: number): number {
  if (frame.height <= 0) return 0;
  const top = Math.max(frame.y, scrollY);
  const bottom = Math.min(frame.y + frame.height, scrollY + viewportHeight);
  return Math.max(0, bottom - top) / frame.height;
}

export function isVisible(frame: Frame, scrollY: number, viewportHeight: number, threshold: number): boolean {
  const ratio = visibleRatio(frame, scrollY, viewportHeight);
  return ratio > 0 && ratio >= threshold;
}
