import React, {useCallback, useMemo} from 'react';
import {DarkTheme, DefaultTheme, NavigationContainer, type Theme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator, type BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useAppSelector} from '../app/store';
import {visibleTabs} from '../config/validateConfig';
import type {TabScreen} from '../config/types';
import {HomeScreen} from '../features/home/HomeScreen';
import {ExploreScreen} from '../features/explore/ExploreScreen';
import {WishlistScreen} from '../features/wishlist/WishlistScreen';
import {TripsScreen} from '../features/trips/TripsScreen';
import {TripDetailScreen} from '../features/trips/TripDetailScreen';
import {ProfileScreen} from '../features/profile/ProfileScreen';
import {AdminScreen} from '../features/profile/AdminScreen';
import {DeveloperScreen} from '../features/profile/DeveloperScreen';
import {PackageDetailScreen} from '../features/details/PackageDetailScreen';
import {CheckoutScreen} from '../features/booking/CheckoutScreen';
import {BookingSuccessScreen} from '../features/booking/BookingSuccessScreen';
import {AdminHomeScreen} from '../features/admin/AdminHomeScreen';
import {AdminPackagesScreen} from '../features/admin/AdminPackagesScreen';
import {AdminPackageEditorScreen} from '../features/admin/AdminPackageEditorScreen';
import {LoginScreen} from '../features/auth/LoginScreen';
import {OffersScreen} from '../features/offers/OffersScreen';
import {ThemeEditorScreen} from '../features/admin/ThemeEditorScreen';
import {DiscountsScreen} from '../features/admin/DiscountsScreen';
import {DiscountEditorScreen} from '../features/admin/DiscountEditorScreen';
import {RegisterScreen} from '../features/auth/RegisterScreen';
import {useTheme} from '../theme/useTheme';
import {TabBar} from './TabBar';
import type {RootStackParamList, TabParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

/** Stable screen id → component. Display labels never decide routing. */
const TAB_COMPONENTS: Record<TabScreen, React.ComponentType> = {
  home: HomeScreen,
  explore: ExploreScreen,
  wishlist: WishlistScreen,
  trips: TripsScreen,
  profile: ProfileScreen,
};

function Tabs() {
  const config = useAppSelector(s => s.config.config);
  const tabs = useMemo(() => visibleTabs(config), [config]);
  const renderTabBar = useCallback((props: BottomTabBarProps) => <TabBar {...props} tabs={tabs} />, [tabs]);
  // If the focused tab disappears, React Navigation drops it from state and falls back to
  // the first route — `home`, which the validator guarantees is always present.
  return (
    <Tab.Navigator initialRouteName="home" backBehavior="initialRoute" screenOptions={{headerShown: false, lazy: true}} tabBar={renderTabBar}>
      {tabs.map(t => (
        <Tab.Screen key={t.screen} name={t.screen} component={TAB_COMPONENTS[t.screen]} options={{title: t.label}} />
      ))}
    </Tab.Navigator>
  );
}

const screenOptions = (background: string) =>
  ({headerShown: false, animation: 'slide_from_right', contentStyle: {backgroundColor: background}}) as const;

/** Travellers and guests: browse, book, trips, account. Login/Register open as modals. */
function UserNavigator() {
  const theme = useTheme();
  return (
    <Stack.Navigator screenOptions={screenOptions(theme.colors.background)}>
      <Stack.Screen name="Tabs" component={Tabs} />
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

/** Administrators only: package CRUD, offers, campaigns/themes. Entirely separate from the user stack. */
function AdminNavigator() {
  const theme = useTheme();
  return (
    <Stack.Navigator initialRouteName="AdminHome" screenOptions={screenOptions(theme.colors.background)}>
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} />
      <Stack.Screen name="AdminPackages" component={AdminPackagesScreen} />
      <Stack.Screen name="AdminPackageEditor" component={AdminPackageEditorScreen} />
      <Stack.Screen name="Discounts" component={DiscountsScreen} />
      <Stack.Screen name="DiscountEditor" component={DiscountEditorScreen} />
      <Stack.Screen name="Admin" component={AdminScreen} />
      <Stack.Screen name="ThemeEditor" component={ThemeEditorScreen} />
      <Stack.Screen name="Developer" component={DeveloperScreen} />
    </Stack.Navigator>
  );
}

export function RootNavigator() {
  const theme = useTheme();
  const isAdmin = useAppSelector(s => s.auth.status === 'signedIn' && s.auth.role === 'ADMIN');
  const navTheme: Theme = useMemo(() => {
    const base = theme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: theme.isDark,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.accent,
      },
    };
  }, [theme]);

  // Re-keyed so signing in/out starts the other navigator from its own first screen.
  return (
    <NavigationContainer key={isAdmin ? 'admin' : 'user'} theme={navTheme}>
      {isAdmin ? <AdminNavigator /> : <UserNavigator />}
    </NavigationContainer>
  );
}
