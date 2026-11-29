# Latest feature: Fragment refs (React Native, React 19.3, 9 Sep 2026)

## What's new

React 19.3 made **Fragment refs** stable. You can now write `<Fragment ref={cb}>`. React calls `cb` with a `FragmentInstance`: a handle to *all the host children* of that fragment, without a wrapper view.

On React Native (the Fabric renderer that ships with RN 0.88), a `FragmentInstance` has DOM-like methods:
- `observeUsing(observer)` / `unobserveUsing(observer)` — attach an `IntersectionObserver` (or `ResizeObserver`) to every host child,
- `getClientRects()`, `compareDocumentPosition()`, `getRootNode()`.

Together with React 19 **ref cleanup functions** (a ref callback can return a cleanup), this gives a clean "attach on mount, detach on unmount" pattern.

Sources:
- [React 19.3](https://react.dev/blog/2026/09/09/react-19-3) — React blog, 9 Sep 2026 (View Transitions and Fragment refs become stable).
- [`<Fragment>` API reference](https://react.dev/reference/react/Fragment) — react.dev.
- [React 19: ref cleanup functions](https://react.dev/blog/2024/12/05/react-19) — React blog, 5 Dec 2024.
- [React Native 0.83](https://reactnative.dev/blog/2025/12/10/react-native-0.83) — RN blog, 10 Dec 2025 (Web APIs work on the New Architecture).
- Checked locally: `node_modules/react-native/Libraries/Renderer/implementations/ReactFabric-dev.js` (RN 0.88.1) implements `FragmentInstance.prototype.observeUsing`, `unobserveUsing`, `getClientRects`, `compareDocumentPosition` and `getRootNode`.

This repo already runs Expo SDK 58, RN 0.88.1 and React 19.3.0, so no upgrade was needed.

## Why it matters

- Impression tracking ("was this offer card on screen?") is a common FinTech and e-commerce task. Analytics, ad billing and A/B tests depend on it.
- The old ways each have a cost:
  - `FlatList` `onViewableItemsChanged` works only inside a virtualized list, and its callback must be stable.
  - Inside a `ScrollView`, you wrap every card in `<View onLayout>`, store frames, and redo the maths on every `onScroll` (JS thread, ~60 events a second).
  - A wrapper `<View>` per child also changes layout and adds native views.
- With a Fragment ref, the card component stays untouched. The platform observer does the visibility work natively and only calls JS when the threshold is crossed.
- Use it for: impressions, lazy loading media, "mark as read", measuring a group of children, focus management across a group.
- Do not use it for: a plain `FlatList` where `viewabilityConfig` already does the job, or when you control the child and a normal element ref is enough.

## Before vs after

```tsx
// Before: wrapper View + onLayout + scroll maths on the JS thread
<ScrollView onScroll={(e) => setScrollY(e.nativeEvent.contentOffset.y)} scrollEventThrottle={16}>
  {offers.map((offer) => (
    <View key={offer.id} onLayout={(e) => frames.set(offer.id, e.nativeEvent.layout)}>
      <OfferCard offer={offer} />
    </View>
  ))}
</ScrollView>
// ...then on every scroll: isVisible(frames.get(id), scrollY, viewportHeight, 0.5)
```

```tsx
// After: React 19.3 Fragment ref + platform IntersectionObserver, no wrapper
const fragmentRef = useCallback((fragment) => {
  const observer = new IntersectionObserver(onEntries, { threshold: 0.5 });
  fragment.observeUsing(observer);
  return () => {               // React 19 ref cleanup
    fragment.unobserveUsing(observer);
    observer.disconnect();
  };
}, [onEntries]);

<Fragment ref={fragmentRef}>
  <OfferCard offer={offer} />
</Fragment>
```

## How this branch uses it

An "Offers for you" screen. Each offer card fires one analytics impression the first time at least 50% of it is visible. A live counter shows "Seen N of M offers".

- `src/features/offers/fragmentImpressions.ts` — the core: `observeImpression()` attaches an observer through `observeUsing`, fires `onSeen` once, returns the cleanup. Narrow types and a type guard for runtimes that cannot observe.
- `src/features/offers/OffersScreen.tsx` — the screen. `TrackedOffer` wraps each card in `<Fragment ref={fragmentRef}>` with a stable `useCallback` ref. Observer and attach function are injectable.
- `src/features/offers/legacyVisibility.ts` — the "before": visible-ratio maths from `onLayout` frames and scroll offset.
- `src/features/offers/offers.ts` — sample offers.
- `src/navigation/RootNavigator.tsx` — home route is now the offers screen.
- `src/features/offers/__tests__/fragmentImpressions.test.ts` — fake `IntersectionObserver` and fake fragment: attach, threshold, fire once, cleanup, unsupported runtimes.
- `src/features/offers/__tests__/OffersScreen.test.tsx` — React really calls every Fragment ref with an instance, the counter and analytics update, cleanup runs on unmount, re-renders do not re-attach.
- `src/features/offers/__tests__/legacyVisibility.test.ts` — the old maths, for comparison.

## Interview talking points

- "A Fragment ref is a handle to a group of children with no extra native view. I use it to observe a card without touching the card component or its layout."
- "The ref callback returns a cleanup. That is React 19 ref cleanup: attach on mount, `unobserveUsing` and `disconnect` on unmount. No `useEffect` plus `useRef` dance."
- "The callback must be stable (`useCallback`). A new function each render means React detaches and re-attaches the observer on every render."
- "Visibility is computed natively by `IntersectionObserver`. JS runs only when the threshold is crossed, not on every scroll frame."
- "I keep the platform API behind a tiny interface (`ObservableFragment`, `ObserverCtor`). Tests pass fakes, and the screen degrades gracefully where the API does not exist."
- "For analytics I fire once per offer per screen visit and dedupe in state, so re-renders or scrolling back do not double count."

**Likely follow-ups**

1. *Why not `onViewableItemsChanged`?* — It works only inside `FlatList`/`SectionList`, measures items rather than any subtree, and the config must be stable. Fragment refs work in any `ScrollView` or static layout. In a long virtualized list I would still use `viewabilityConfig`.
2. *What if the fragment has several children?* — `observeUsing` attaches the observer to every host child. Entries arrive per child; I count an impression when any of them crosses the threshold. Children added later are observed automatically.
3. *How do you test this in Jest?* — The Jest test renderer gives a FragmentInstance without `observeUsing`, so I unit-test the attach logic with a fake observer and fragment, and in component tests I inject the attach function to prove React calls the refs and runs the cleanups.

## Gotchas and compatibility

- **Versions**: React 19.3+ for stable Fragment refs. On React Native you need the New Architecture (Fabric). This repo: Expo SDK 58, RN 0.88.1, React 19.3.0.
- **IntersectionObserver on RN** is installed by `setUpDefaultReactNativeEnvironment` only when the `enableIntersectionObserverByDefault` feature flag is on. The screen checks `globalThis.IntersectionObserver` and shows a note when it is missing.
- **TypeScript**: `@types/react` 19.3 types `FragmentInstance` as an empty interface. Keep your own narrow type and a runtime type guard.
- **Jest**: the test renderer's FragmentInstance has no DOM methods. Do not rely on them in component tests; inject instead.
- **Thresholds** are a share of each child's own area. A card taller than the viewport may never reach 1.0.
- **Dependency bumps in this branch**: none.

## Run it

```bash
git checkout latest/2026-11-29-fragment-refs
npm install
npx tsc --noEmit
npx expo lint
npx jest
npx expo start
```
