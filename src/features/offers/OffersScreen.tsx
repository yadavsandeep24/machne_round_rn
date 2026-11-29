import { Fragment, useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../../ui/theme';
import { observeImpression, platformObserver, type ObserveFragment, type ObserverCtor } from './fragmentImpressions';
import { OFFERS, type Offer } from './offers';

type Props = {
  offers?: readonly Offer[];
  /** Defaults to the platform IntersectionObserver. */
  Observer?: ObserverCtor;
  /** Injected in tests; defaults to the real Fragment-ref observer. */
  observeFragment?: ObserveFragment;
  /** Analytics hook: called once per offer, the first time it is seen. */
  onImpression?: (offerId: string) => void;
  threshold?: number;
};

export function OffersScreen({
  offers = OFFERS,
  Observer = platformObserver(),
  observeFragment = observeImpression,
  onImpression,
  threshold = 0.5,
}: Props) {
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set());

  const markSeen = useCallback(
    (offerId: string) => {
      setSeen((previous) => (previous.has(offerId) ? previous : new Set(previous).add(offerId)));
      onImpression?.(offerId);
    },
    [onImpression],
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Offers for you</Text>
      <Text style={styles.counter} accessibilityLiveRegion="polite">
        Seen {seen.size} of {offers.length} offers
      </Text>
      {Observer ? null : (
        <Text style={styles.note}>Impression tracking is off: this runtime has no IntersectionObserver.</Text>
      )}
      {offers.map((offer) => (
        <TrackedOffer
          key={offer.id}
          offer={offer}
          seen={seen.has(offer.id)}
          Observer={Observer}
          observeFragment={observeFragment}
          threshold={threshold}
          onSeen={markSeen}
        />
      ))}
    </ScrollView>
  );
}

type TrackedOfferProps = {
  offer: Offer;
  seen: boolean;
  Observer: ObserverCtor | undefined;
  observeFragment: ObserveFragment;
  threshold: number;
  onSeen: (offerId: string) => void;
};

function TrackedOffer({ offer, seen, Observer, observeFragment, threshold, onSeen }: TrackedOfferProps) {
  const { id } = offer;
  // A stable ref callback: React calls it with the FragmentInstance on mount and runs the
  // returned cleanup on unmount (or when a dependency changes). No wrapper <View> needed.
  const fragmentRef = useCallback(
    (fragment: unknown) => observeFragment(fragment, { Observer, threshold, onSeen: () => onSeen(id) }),
    [observeFragment, Observer, threshold, onSeen, id],
  );

  return (
    <Fragment ref={fragmentRef}>
      <View style={styles.card} accessibilityLabel={`${offer.title}${seen ? ', seen' : ''}`}>
        <Text style={styles.cardTitle}>{offer.title}</Text>
        <Text style={styles.cardDetail}>{offer.detail}</Text>
      </View>
    </Fragment>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background, flexGrow: 1 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  counter: { color: colors.muted },
  note: { color: colors.error },
  card: { padding: spacing.lg, borderRadius: 12, backgroundColor: colors.surface, minHeight: 160, gap: spacing.xs },
  cardTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  cardDetail: { color: colors.muted },
});
