import React, {type PropsWithChildren} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTheme} from '../../../theme/useTheme';
import {withAlpha} from '../../utils/color';

type Props = PropsWithChildren<{title: string; subtitle?: string; badge?: React.ReactNode}>;

/** Theme-coloured header with soft decorative circles and rounded bottom corners, shared by Explore and Saved. */
export function GradientHeader({title, subtitle, badge, children}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const on = theme.colors.onPrimary;
  return (
    <LinearGradient
      colors={[theme.colors.primary, theme.colors.secondary]}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={[styles.wrap, {paddingTop: insets.top + 12}]}>
      <View style={[styles.circle, styles.c1, {backgroundColor: withAlpha(on, 0.1)}]} pointerEvents="none" />
      <View style={[styles.circle, styles.c2, {backgroundColor: withAlpha(on, 0.08)}]} pointerEvents="none" />
      <Animated.View entering={FadeInDown.duration(400)} style={styles.row}>
        <View style={styles.flex}>
          <Text style={[theme.type.title, {color: on}]} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? <Text style={[theme.type.body, {color: withAlpha(on, 0.85)}]}>{subtitle}</Text> : null}
        </View>
        {badge}
      </Animated.View>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {paddingHorizontal: 16, paddingBottom: 20, gap: 14, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden'},
  row: {flexDirection: 'row', alignItems: 'center', gap: 12},
  flex: {flex: 1},
  circle: {position: 'absolute', borderRadius: 999},
  c1: {width: 190, height: 190, top: -70, right: -50},
  c2: {width: 120, height: 120, bottom: -50, left: -30},
});
