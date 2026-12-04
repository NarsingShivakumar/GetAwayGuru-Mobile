import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import Animated, {useAnimatedStyle, useSharedValue, withSpring} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ConfigIcon} from '../shared/components/ui/Icon';
import {PressableScale} from '../shared/components/ui/PressableScale';
import type {TabConfig} from '../features/remoteConfig';
import {useTheme} from '../theme/useTheme';

type Props = BottomTabBarProps & {tabs: TabConfig[]};

/** Floating tab bar with an animated pill; labels/icons come from config. */
export function TabBar({state, navigation, tabs}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [width, setWidth] = React.useState(0);
  const count = state.routes.length;
  const itemW = count ? width / count : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withSpring(state.index * itemW, {damping: 20, stiffness: 220});
  }, [state.index, itemW, x]);

  const pill = useAnimatedStyle(() => ({transform: [{translateX: x.value}]}));

  return (
    <View style={[styles.outer, {paddingBottom: Math.max(insets.bottom, 10), backgroundColor: theme.colors.background}]}>
      <View
        onLayout={e => setWidth(e.nativeEvent.layout.width - 12)}
        accessibilityRole="tablist"
        style={[styles.bar, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.pill, shadowOpacity: theme.isDark ? 0 : 0.1}]}>
        {itemW > 0 ? <Animated.View style={[styles.pill, {width: itemW, backgroundColor: theme.colors.primarySoft, borderRadius: theme.radius.pill}, pill]} /> : null}
        {state.routes.map((route, index) => {
          const tab = tabs.find(t => t.screen === route.name);
          const focused = state.index === index;
          const color = focused ? theme.colors.primary : theme.colors.textSecondary;
          const onPress = () => {
            const event = navigation.emit({type: 'tabPress', target: route.key, canPreventDefault: true});
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };
          return (
            <PressableScale
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{selected: focused}}
              accessibilityLabel={tab?.label ?? route.name}
              style={styles.item}>
              <ConfigIcon name={tab?.icon} size={22} color={color} strokeWidth={focused ? 2.4 : 2} />
              <Text style={[theme.type.caption, {color, fontWeight: focused ? '800' : '600'}]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {tab?.label ?? route.name}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {paddingHorizontal: 12, paddingTop: 6},
  bar: {flexDirection: 'row', padding: 6, borderWidth: StyleSheet.hairlineWidth, shadowColor: '#000', shadowRadius: 16, shadowOffset: {width: 0, height: 6}, elevation: 8},
  pill: {position: 'absolute', top: 6, bottom: 6, left: 6},
  item: {flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2},
});
