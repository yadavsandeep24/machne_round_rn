import { guessPostureFromWindow } from '../legacyPosture';
import { toPosture } from '../posture';

describe('toPosture (expo-hinge)', () => {
  test('no hinge means none', () => {
    expect(toPosture(null)).toBe('none');
  });

  test('maps iOS statuses', () => {
    expect(toPosture({ angle: 0, status: 'closed' })).toBe('closed');
    expect(toPosture({ angle: 110, status: 'partiallyOpen' })).toBe('tabletop');
    expect(toPosture({ angle: 180, status: 'fullyOpen' })).toBe('flat');
  });

  test('Android never says closed, so a small angle counts as closed', () => {
    expect(toPosture({ angle: 5, status: 'unknown' })).toBe('closed');
    expect(toPosture({ angle: 14, status: 'partiallyOpen' })).toBe('closed');
    expect(toPosture({ angle: 15, status: 'partiallyOpen' })).toBe('tabletop');
  });

  test('unknown with an open angle means the window does not span the fold', () => {
    expect(toPosture({ angle: 170, status: 'unknown' })).toBe('none');
  });
});

describe('guessPostureFromWindow (before)', () => {
  test('a normal phone with no hinge is wrongly reported as closed', () => {
    expect(guessPostureFromWindow(390)).toBe('closed');
  });

  test('a half-open foldable looks flat: tabletop cannot be detected', () => {
    // Same inner-screen width whether the hinge is at 90° or 180°.
    expect(guessPostureFromWindow(673)).toBe('flat');
    expect(toPosture({ angle: 90, status: 'partiallyOpen' })).toBe('tabletop');
  });
});
