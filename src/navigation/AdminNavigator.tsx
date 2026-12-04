import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {RootStackParamList} from './navigation.types';
import {useTheme} from '../theme/useTheme';
import {AdminHomeScreen} from '../features/admin';
import {AdminPackagesScreen} from '../features/admin';
import {AdminPackageEditorScreen} from '../features/admin';
import {DiscountsScreen} from '../features/admin';
import {DiscountEditorScreen} from '../features/admin';
import {CampaignsScreen} from '../features/admin';
import {ThemeEditorScreen} from '../features/admin';
import {DeveloperScreen} from '../features/settings';
import {stackScreenOptions} from './screenOptions';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Administrators only: package CRUD, offers, campaigns and themes. Entirely separate from the user stack. */
export function AdminNavigator() {
  const theme = useTheme();
  return (
    <Stack.Navigator initialRouteName="AdminHome" screenOptions={stackScreenOptions(theme.colors.background)}>
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} />
      <Stack.Screen name="AdminPackages" component={AdminPackagesScreen} />
      <Stack.Screen name="AdminPackageEditor" component={AdminPackageEditorScreen} />
      <Stack.Screen name="Discounts" component={DiscountsScreen} />
      <Stack.Screen name="DiscountEditor" component={DiscountEditorScreen} />
      <Stack.Screen name="Admin" component={CampaignsScreen} />
      <Stack.Screen name="ThemeEditor" component={ThemeEditorScreen} />
      <Stack.Screen name="Developer" component={DeveloperScreen} />
    </Stack.Navigator>
  );
}
