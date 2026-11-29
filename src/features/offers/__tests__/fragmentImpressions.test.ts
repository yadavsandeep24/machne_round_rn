import {
  isImpression,
  isObservableFragment,
  observeImpression,
  type IntersectionEntryLike,
  type ObserverLike,
} from '../fragmentImpressions';

class FakeObserver implements ObserverLike {
  static instances: FakeObserver[] = [];
  disconnected = false;
  constructor(
    readonly callback: (entries: readonly IntersectionEntryLike[]) => void,
    readonly options?: { threshold?: number | number[] },
  ) {
    FakeObserver.instances.push(this);
  }
  disconnect() {
    this.disconnected = true;
  }
  emit(...entries: IntersectionEntryLike[]) {
    this.callback(entries);
  }
}

function fakeFragment() {
  return { observeUsing: jest.fn(), unobserveUsing: jest.fn() };
}

function lastObserver(): FakeObserver {
  const observer = FakeObserver.instances.at(-1);
  if (!observer) throw new Error('no observer was created');
  return observer;
}

beforeEach(() => {
  FakeObserver.instances = [];
});

test('attaches one observer to the fragment with the threshold', () => {
  const fragment = fakeFragment();
  observeImpression(fragment, { Observer: FakeObserver, threshold: 0.5, onSeen: jest.fn() });

  const observer = lastObserver();
  expect(observer.options).toEqual({ threshold: 0.5 });
  expect(fragment.observeUsing).toHaveBeenCalledWith(observer);
});

test('fires onSeen once, only when enough of the card is visible', () => {
  const onSeen = jest.fn();
  observeImpression(fakeFragment(), { Observer: FakeObserver, threshold: 0.5, onSeen });
  const observer = lastObserver();

  observer.emit({ isIntersecting: true, intersectionRatio: 0.2 });
  expect(onSeen).not.toHaveBeenCalled();

  observer.emit({ isIntersecting: true, intersectionRatio: 0.6 });
  observer.emit({ isIntersecting: true, intersectionRatio: 1 });
  expect(onSeen).toHaveBeenCalledTimes(1);
});

test('cleanup detaches from the fragment and disconnects the observer', () => {
  const fragment = fakeFragment();
  const cleanup = observeImpression(fragment, { Observer: FakeObserver, threshold: 0.5, onSeen: jest.fn() });
  const observer = lastObserver();

  cleanup?.();

  expect(fragment.unobserveUsing).toHaveBeenCalledWith(observer);
  expect(observer.disconnected).toBe(true);
});

test('does nothing when the platform cannot observe', () => {
  expect(observeImpression(fakeFragment(), { Observer: undefined, threshold: 0.5, onSeen: jest.fn() })).toBeUndefined();
  // e.g. the Jest test renderer: its FragmentInstance has no observeUsing
  expect(observeImpression({ children: [] }, { Observer: FakeObserver, threshold: 0.5, onSeen: jest.fn() })).toBeUndefined();
  expect(observeImpression(null, { Observer: FakeObserver, threshold: 0.5, onSeen: jest.fn() })).toBeUndefined();
  expect(FakeObserver.instances).toHaveLength(0);
});

test('helpers', () => {
  expect(isObservableFragment(fakeFragment())).toBe(true);
  expect(isObservableFragment({ observeUsing: () => {} })).toBe(false);
  expect(isImpression({ isIntersecting: false, intersectionRatio: 1 }, 0.5)).toBe(false);
  expect(isImpression({ isIntersecting: true, intersectionRatio: 0.5 }, 0.5)).toBe(true);
});
