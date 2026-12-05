import type { EventSubscription } from 'expo';
import type { Hinge, HingeChangeEvent } from 'expo-hinge';
import { act, useSyncExternalStore } from 'react';

/**
 * In-memory stand-in for expo-hinge. Same exports as the real module, plus
 * `setHinge` so a test can "fold" the device. Use with:
 *   jest.mock('expo-hinge', () => jest.requireActual('<path>/test/fakeHinge'));
 */
let current: Hinge | null = null;
const listeners = new Set<(event: HingeChangeEvent) => void>();

export const isAvailable = () => true;
export const getHinge = () => current;

export function addHingeListener(listener: (event: HingeChangeEvent) => void): EventSubscription {
  listeners.add(listener);
  return { remove: () => listeners.delete(listener) };
}

export function useHinge(): Hinge | null {
  return useSyncExternalStore(
    (onChange) => addHingeListener(onChange).remove,
    getHinge,
  );
}

/** Fold or unfold the fake device and flush React updates. */
export async function setHinge(hinge: Hinge | null) {
  await act(async () => {
    current = hinge;
    listeners.forEach((listener) => listener({ hinge }));
  });
}

export function resetHinge() {
  current = null;
  listeners.clear();
}
