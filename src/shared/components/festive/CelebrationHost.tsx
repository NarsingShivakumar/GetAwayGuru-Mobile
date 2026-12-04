import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import Animated, {FadeIn, FadeInDown, FadeOut} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppSelector} from '../../../store/hooks';
import type {Motif} from '../../../features/remoteConfig/types/config.types';
import {useTheme} from '../../../theme/useTheme';
import {CELEBRATION_MOTIFS, festivePalette} from '../../utils/festiveMeta';
import {FestiveOverlay} from './FestiveOverlay';

const KEY = 'gag.celebrated.v1';
const DURATION_MS = 4200;
const EMOJI: Partial<Record<Motif, string>> = {fireworks: '🎆', snowfall: '🎄', confetti: '🎉', colours: '🌈', sparkles: '✨', diya: '🪔'};

/**
 * Full-screen, one-time celebration when a festive theme goes live (Diwali crackers, Christmas snow…).
 * Plays once per published version; admin previews always play. Never blocks touches.
 */
export function CelebrationHost() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {width, height} = useWindowDimensions();
  const {config, source} = useAppSelector(s => s.config);
  const [active, setActive] = useState<{key: string; motif: Motif; name: string; title: string} | null>(null);

  useEffect(() => {
    if (source === 'bundled' || !CELEBRATION_MOTIFS.includes(config.motif)) return;
    const key = `${config.activeThemeId}:${config.version}`;
    let cancelled = false;
    (async () => {
      const seen = source === 'preview' ? null : await AsyncStorage.getItem(KEY).catch(() => null);
      if (cancelled || seen === key) return;
      if (source !== 'preview') AsyncStorage.setItem(KEY, key).catch(() => undefined);
      setActive({key: `${key}:${Date.now()}`, motif: config.motif, name: (config.themeName ?? '').split('·')[0].trim(), title: config.titles.home});
    })();
    return () => {
      cancelled = true;
    };
  }, [config, source]);

  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setActive(null), DURATION_MS);
    return () => clearTimeout(t);
  }, [active]);

  if (!active) return null;
  return (
    <Animated.View key={active.key} entering={FadeIn.duration(250)} exiting={FadeOut.duration(600)} style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[StyleSheet.absoluteFill, {backgroundColor: 'rgba(0,0,0,0.18)'}]} />
      <FestiveOverlay motif={active.motif} width={width} height={height} intensity="celebration" palette={festivePalette(active.motif, theme.colors)} />
      <Animated.View
        entering={FadeInDown.delay(200).springify().damping(14)}
        style={[styles.pill, {top: insets.top + 64, backgroundColor: theme.colors.primary, borderColor: theme.colors.accent}]}
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${active.name} is here. ${active.title}`}>
        <Text style={styles.emoji}>{EMOJI[active.motif] ?? '✨'}</Text>
        <View>
          {active.name ? <Text style={[theme.type.label, {color: theme.colors.onPrimary, opacity: 0.85}]}>{active.name} is here</Text> : null}
          <Text style={[theme.type.heading, {color: theme.colors.onPrimary}]} numberOfLines={1}>
            {active.title}
          </Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {position: 'absolute', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, borderWidth: 2, maxWidth: '90%', elevation: 10, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 14, shadowOffset: {width: 0, height: 6}},
  emoji: {fontSize: 26},
});
