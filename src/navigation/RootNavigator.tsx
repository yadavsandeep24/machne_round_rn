import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { OffersScreen } from '../features/offers/OffersScreen';

export type RootStackParamList = {
  Home: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={OffersScreen} options={{ title: 'Offers' }} />
    </Stack.Navigator>
  );
}
