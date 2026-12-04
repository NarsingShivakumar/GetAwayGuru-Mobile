import React, {useCallback, useMemo} from 'react';
import {createBottomTabNavigator, type BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useAppSelector} from '../store/hooks';
import {visibleTabs} from '../features/remoteConfig';
import type {TabScreen} from '../features/remoteConfig';
import type {TabParamList} from './navigation.types';
import {HomeScreen} from '../features/home';
import {ExploreScreen} from '../features/catalog';
import {WishlistScreen} from '../features/wishlist';
import {TripsScreen} from '../features/trips';
import {ProfileScreen} from '../features/profile';
import {TabBar} from './TabBar';

const Tab = createBottomTabNavigator<TabParamList>();

/** Stable screen id → component. Display labels never decide routing. */
const TAB_COMPONENTS: Record<TabScreen, React.ComponentType> = {
  home: HomeScreen,
  explore: ExploreScreen,
  wishlist: WishlistScreen,
  trips: TripsScreen,
  profile: ProfileScreen,
};

/** Bottom tabs of the traveller app. Which tabs exist, and their labels, come from the backend config. */
export function MainTabs() {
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
