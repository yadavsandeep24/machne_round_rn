import { render, screen } from '@testing-library/react-native';
import { act } from 'react';

import type { ImpressionOptions, ObserveFragment, ObserverCtor } from '../fragmentImpressions';
import { OffersScreen } from '../OffersScreen';

/** Records every Fragment ref attach so the test can play the observer's role. */
function recordingObserve() {
  const attached: { fragment: unknown; options: ImpressionOptions; cleanup: jest.Mock }[] = [];
  const observe: ObserveFragment = (fragment, options) => {
    const cleanup = jest.fn();
    attached.push({ fragment, options, cleanup });
    return cleanup;
  };
  const seeOffer = (index: number) => {
    const entry = attached[index];
    if (!entry) throw new Error(`no fragment ref at ${index}`);
    entry.options.onSeen();
  };
  return { attached, observe, seeOffer };
}

const FakeObserver = class {
  disconnect() {}
} as unknown as ObserverCtor;

test('React calls each Fragment ref with an instance, once per card', async () => {
  const { attached, observe } = recordingObserve();
  await render(<OffersScreen Observer={FakeObserver} observeFragment={observe} />);

  expect(attached).toHaveLength(4);
  attached.forEach(({ fragment, options }) => {
    expect(fragment).not.toBeNull();
    expect(options.threshold).toBe(0.5);
  });
});

test('seen offers update the counter and analytics fire once per offer', async () => {
  const { observe, seeOffer } = recordingObserve();
  const onImpression = jest.fn();
  await render(<OffersScreen Observer={FakeObserver} observeFragment={observe} onImpression={onImpression} />);
  expect(screen.getByText('Seen 0 of 4 offers')).toBeTruthy();

  await act(async () => {
    seeOffer(0);
    seeOffer(2);
  });

  expect(screen.getByText('Seen 2 of 4 offers')).toBeTruthy();
  expect(screen.getByLabelText('₹50 cashback on UPI, seen')).toBeTruthy();
  expect(onImpression.mock.calls).toEqual([['upi-cashback'], ['bill-autopay']]);
});

test('ref cleanup runs on unmount (React 19 ref cleanup functions)', async () => {
  const { attached, observe } = recordingObserve();
  const view = await render(<OffersScreen Observer={FakeObserver} observeFragment={observe} />);

  await view.unmount();

  attached.forEach(({ cleanup }) => expect(cleanup).toHaveBeenCalledTimes(1));
});

test('re-renders do not re-attach observers (stable ref callbacks)', async () => {
  const { attached, observe, seeOffer } = recordingObserve();
  await render(<OffersScreen Observer={FakeObserver} observeFragment={observe} />);

  await act(async () => seeOffer(1));

  expect(attached).toHaveLength(4);
});

test('shows a note when the runtime has no IntersectionObserver', async () => {
  // Jest has no IntersectionObserver, so the default platformObserver() is undefined.
  await render(<OffersScreen />);
  expect(screen.getByText(/Impression tracking is off/)).toBeTruthy();
});
