import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { WalletScreen } from '../features/wallet/WalletScreen';

export type RootStackParamList = {
  Home: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={WalletScreen} options={{ title: 'Wallet' }} />
    </Stack.Navigator>
  );
}
