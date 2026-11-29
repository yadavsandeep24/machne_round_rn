import { isVisible, visibleRatio } from '../legacyVisibility';

// Before: manual maths from onLayout frames + onScroll offset.
test('visible ratio of a card inside the viewport', () => {
  const card = { y: 400, height: 200 };
  expect(visibleRatio(card, 0, 500)).toBeCloseTo(0.5); // half of it below the fold
  expect(visibleRatio(card, 300, 500)).toBe(1);
  expect(visibleRatio(card, 700, 500)).toBe(0); // scrolled past
  expect(visibleRatio({ y: 0, height: 0 }, 0, 500)).toBe(0);
});

test('threshold check', () => {
  const card = { y: 400, height: 200 };
  expect(isVisible(card, 0, 500, 0.5)).toBe(true);
  expect(isVisible(card, 0, 450, 0.5)).toBe(false);
});
