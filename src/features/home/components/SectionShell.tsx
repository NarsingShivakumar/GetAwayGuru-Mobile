import React from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import type {HomeSection} from '../../remoteConfig';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {useTheme} from '../../../theme/useTheme';

/** Applies the backend-defined background and the enter animation for every section. */
export function SectionShell({section, index, children, padded = true}: {section: HomeSection; index: number; children: React.ReactNode; padded?: boolean}) {
  const theme = useTheme();
  const bg = section.background;
  // Self-styled sections (offer strip) paint their own background.
  const hasBg = bg.kind !== 'none' && padded;
  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 6) * 70).springify().damping(18)}
      style={[
        hasBg && {marginHorizontal: 12, borderRadius: theme.radius.lg, overflow: 'hidden', paddingVertical: 18},
        {marginBottom: theme.spacing.lg},
      ]}>
      {hasBg && bg.kind === 'color' ? <View style={[StyleSheet.absoluteFill, {backgroundColor: bg.value}]} /> : null}
      {hasBg && bg.kind === 'gradient' ? (
        <LinearGradient colors={bg.value} start={{x: 0, y: 0}} end={{x: 1, y: 1}} style={StyleSheet.absoluteFill} />
      ) : null}
      {hasBg && bg.kind === 'image' ? (
        <>
          <RemoteImage uri={bg.value} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, {backgroundColor: theme.colors.scrim}]} />
        </>
      ) : null}
      {children}
    </Animated.View>
  );
}

/** True when the section paints its own background → content should use light text. */
export const onColoredBackground = (s: HomeSection) => s.background.kind !== 'none' && s.type !== 'offer_strip';
