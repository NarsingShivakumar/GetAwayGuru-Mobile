import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {RootStackParamList} from './navigation.types';
import {useTheme} from '../theme/useTheme';
import {PackageDetailScreen} from '../features/catalog';
import {CheckoutScreen} from '../features/booking';
import {BookingSuccessScreen} from '../features/booking';
import {TripDetailScreen} from '../features/trips';
import {DeveloperScreen} from '../features/settings';
import {OffersScreen} from '../features/offers';
import {LoginScreen} from '../features/auth';
import {RegisterScreen} from '../features/auth';
import {MainTabs} from './MainTabs';
import {stackScreenOptions} from './screenOptions';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Travellers and guests: browse, book, trips, account. Login/Register open as modals. */
export function UserNavigator() {
  const theme = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme.colors.background)}>
      <Stack.Screen name="Tabs" component={MainTabs} />
      <Stack.Screen name="PackageDetail" component={PackageDetailScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="BookingSuccess" component={BookingSuccessScreen} options={{animation: 'fade', gestureEnabled: false}} />
      <Stack.Screen name="TripDetail" component={TripDetailScreen} />
      <Stack.Screen name="Developer" component={DeveloperScreen} />
      <Stack.Screen name="Offers" component={OffersScreen} />
      <Stack.Group screenOptions={{presentation: 'modal', animation: 'slide_from_bottom'}}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
      </Stack.Group>
    </Stack.Navigator>
  );
}
