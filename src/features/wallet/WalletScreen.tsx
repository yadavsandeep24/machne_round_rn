import { useHinge } from 'expo-hinge';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../../ui/theme';
import { postureLabel, toPosture } from './posture';
import { useCounterMode } from './useCounterMode';
import { useFoldPrivacy } from './useFoldPrivacy';
import { formatInr, wallet } from './wallet';

export function WalletScreen() {
  // Expo SDK 58: live hinge angle + status. First render already has the
  // cached value; null on devices without a hinge (and in Expo Go/web).
  const hinge = useHinge();
  const posture = toPosture(hinge);
  const privacy = useFoldPrivacy(posture);
  const counter = useCounterMode(posture);

  return (
    <View style={styles.screen}>
      <Text style={styles.badge} accessibilityRole="text">
        {postureLabel[posture]}
        {hinge ? ` · ${Math.round(hinge.angle)}°` : ''}
      </Text>

      <View style={styles.card}>
        <Text style={styles.muted}>Wallet balance</Text>
        <Text style={styles.balance} testID="balance">
          {privacy.masked ? '₹ ••••••' : formatInr(wallet.balancePaise)}
        </Text>
        <Text style={styles.muted} testID="card">
          {privacy.masked ? 'Card •••• ••••' : `Card •••• ${wallet.cardLast4}`}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={privacy.masked ? privacy.reveal : privacy.hide}
          style={styles.button}
        >
          <Text style={styles.buttonText}>{privacy.masked ? 'Show balance' : 'Hide balance'}</Text>
        </Pressable>
        {privacy.autoMasks > 0 && (
          <Text style={styles.muted}>Hidden automatically when you folded the phone.</Text>
        )}
      </View>

      {counter.available && !counter.open && (
        <Pressable accessibilityRole="button" onPress={counter.show} style={styles.button}>
          <Text style={styles.buttonText}>Show pay QR to customer</Text>
        </Pressable>
      )}

      {counter.open && (
        <View style={styles.counter} testID="counter-panel">
          <Text style={styles.qr} accessibilityLabel="Payment QR code">
            QR
          </Text>
          <Text>Scan to pay {wallet.merchantVpa}</Text>
          <Pressable accessibilityRole="button" onPress={counter.close} style={styles.button}>
            <Text style={styles.buttonText}>Done</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.lg, gap: spacing.lg, backgroundColor: colors.background },
  badge: { alignSelf: 'flex-start', color: colors.muted, backgroundColor: colors.surface, padding: spacing.sm },
  card: { padding: spacing.lg, gap: spacing.sm, borderRadius: 12, backgroundColor: colors.surface },
  balance: { fontSize: 32, fontWeight: '700', color: colors.text },
  muted: { color: colors.muted },
  button: { alignSelf: 'flex-start', paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: 8, backgroundColor: colors.primary },
  buttonText: { color: '#FFFFFF', fontWeight: '600' },
  counter: { alignItems: 'center', gap: spacing.md, padding: spacing.xl, borderWidth: 1, borderColor: colors.border, borderRadius: 12 },
  qr: { fontSize: 64, fontWeight: '800', color: colors.text },
});
