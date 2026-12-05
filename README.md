# Latest feature: `expo-hinge` (React Native / Expo, Expo SDK 58, 15 Oct 2026)

## What's new

Expo SDK 58 adds a new package, **`expo-hinge`**. It tells JavaScript the hinge angle and status of a foldable phone: Android foldables (Android 11+) and the new iPhone Duo (iOS 27.1+).

It gives you four things:

- `useHinge()`: a hook that returns `{ angle, status }` or `null`, and re-renders on every change. The first render already has the current value.
- `getHinge()`: the same value, read synchronously.
- `addHingeListener(listener)`: a subscription for side effects, without re-rendering.
- `isAvailable()`: whether this build and OS can report a hinge at all.

`status` is `'closed' | 'partiallyOpen' | 'fullyOpen' | 'unknown'`. There is also `useAnimatedHinge()` in `expo-hinge/reanimated` for UI-thread animations.

Sources:

- [Expo SDK 58 changelog](https://expo.dev/changelog/sdk-58) (expo.dev, 15 Oct 2026): introduces `expo-hinge`.
- [expo-hinge API reference](https://docs.expo.dev/versions/latest/sdk/hinge/) (Expo docs, SDK 58).
- [React Native 0.88](https://reactnative.dev/blog/2026/10/19/react-native-0.88) (reactnative.dev, 19 Oct 2026): the RN version in SDK 58; adds the iOS SceneDelegate support that iOS 27 and the iPhone Duo need.

## Why it matters

Before this, Expo had no hinge API. You either wrote your own native module on top of Jetpack WindowManager (Android only), or you guessed the posture from the window size. The guess is often wrong: a normal phone looks "folded", and a half-open phone has the same window size as a flat one.

Now foldables are on both platforms, so "what happens when the user folds the phone?" is a fair interview question.

The Expo docs give one clear rule: **use hinge state for interactions and effects, not for layout.** Layout should follow the window size (`useWindowDimensions`), because the window can change for many reasons (split view, rotation, external display). The hinge is for things like:

- hiding sensitive data when the device folds shut,
- a "tabletop" mode when the phone stands half open,
- pausing or resuming work.

Do not use it when you only need responsive layout, or when your app does not run on foldables.

## Before vs after

```ts
// Before: guess from the window size. Wrong for normal phones, blind to tabletop.
const { width } = useWindowDimensions();
const posture = width < 600 ? 'closed' : 'flat';

// After (Expo SDK 58): read the real hinge.
import { useHinge } from 'expo-hinge';

const hinge = useHinge(); // { angle: 100, status: 'partiallyOpen' } or null
const posture = toPosture(hinge); // 'none' | 'closed' | 'tabletop' | 'flat'
```

## How this branch uses it

The home route is a **wallet** screen. Folding the phone shut hides the balance. Standing it half open offers to show a pay QR to a customer.

- `src/features/wallet/WalletScreen.tsx`: calls `useHinge()`, shows the posture, the masked balance, and the counter-mode QR.
- `src/features/wallet/posture.ts`: maps the raw hinge to `none / closed / tabletop / flat`, with the Android small-angle rule.
- `src/features/wallet/legacyPosture.ts`: the old window-size guess, kept for comparison.
- `src/features/wallet/useFoldPrivacy.ts`: masks on fold; unfolding never reveals again by itself.
- `src/features/wallet/useCounterMode.ts`: counter mode only while in tabletop; leaving tabletop closes it.
- `test/fakeHinge.ts`: an in-memory `expo-hinge` with `setHinge()` so tests can fold the device.
- `src/features/wallet/__tests__/posture.test.ts`: mapping rules, and the cases where the old guess fails.
- `src/features/wallet/__tests__/WalletScreen.test.tsx`: fold to mask, unfold stays masked, Android angle rule, tabletop counter mode, no-hinge phone.

## Interview talking points

- "`expo-hinge` is new in SDK 58. It gives angle and status through a hook, a sync getter and a listener. It returns `null` on phones without a hinge, so the same code runs everywhere."
- "I map the raw hinge to a small domain type, `Posture`. Components depend on my type, not on the native shape, and I can unit test the mapping."
- "Android never reports `closed`, so I treat an angle under 15° as closed. That rule comes from the Expo docs."
- "Hinge drives effects, not layout. Layout follows the window size. Folding shut masks the balance; that is a security effect."
- "Unfolding does not reveal the balance again. Security state should only get weaker on an explicit user action."
- "I react to posture changes by storing the previous value in state during render, not with setState inside `useEffect`. That avoids one render where the old (revealed) value is still on screen."

Likely follow-ups:

- **How do you test it without a foldable?** I mock the module with an in-memory fake that has the same exports plus `setHinge()`. Tests fold and unfold the "device" inside `act()`.
- **Why not `addHingeListener` everywhere?** Use the listener for effects that should not re-render, like analytics or pausing a video. Use `useHinge()` when the UI shows the value.
- **What about smooth animations tied to the angle?** Use `useAnimatedHinge()` from `expo-hinge/reanimated`. It updates a shared value on the UI thread, so it keeps up even when the JS thread is busy.

## Gotchas and compatibility

- Needs Expo SDK 58 (React Native 0.88).
- Android: Android 11 (API 30)+ and a device with a hinge angle sensor. Status is never `closed`; it is `unknown` while the window does not span the fold (for example on the outer screen).
- iOS: iOS 27.1+, built with the iOS 27.1 SDK (Xcode 27.1). Older builds and devices report `null`.
- Web always returns `null`. Expo Go for SDK 58 was not out at release time, so use a development build.
- Angle update rate and precision are system policy. Do not depend on a fixed frequency.
- iOS 27 apps need the UIScene lifecycle. RN 0.88 / SDK 58 handle this; bare apps must move to a SceneDelegate.

Dependency change in this branch: added `expo-hinge ~58.0.2` with `npx expo install expo-hinge`.

## Run it

```bash
git checkout latest/2026-12-05-expo-hinge
npm install
npx tsc --noEmit
npx expo lint
npx jest
npx expo run:android   # or run:ios; a development build is needed for the native module
```
