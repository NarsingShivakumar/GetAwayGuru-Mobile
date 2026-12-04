import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import type {Occasion} from '../types/offers.types';
import {useTheme, type AppTheme} from '../../../theme/useTheme';

export const OCCASION_META: Record<Occasion, {label: string; emoji: string; tone: (t: AppTheme) => string}> = {
  FESTIVAL: {label: 'Festive', emoji: '🎉', tone: t => t.colors.accent},
  ANNIVERSARY: {label: 'Anniversary', emoji: '🎂', tone: t => t.colors.secondary},
  SEASONAL: {label: 'Seasonal', emoji: '🍃', tone: t => t.colors.success},
  FLASH: {label: 'Flash sale', emoji: '⚡', tone: t => t.colors.error},
  GENERAL: {label: 'Offer', emoji: '🏷️', tone: t => t.colors.primary},
};

export function OccasionBadge({occasion, onImage}: {occasion: Occasion; onImage?: boolean}) {
  const theme = useTheme();
  const meta = OCCASION_META[occasion];
  const tone = meta.tone(theme);
  return (
    <View style={[styles.pill, {backgroundColor: onImage ? 'rgba(255,255,255,0.22)' : `${tone}22`, borderRadius: theme.radius.pill}]} accessibilityLabel={`${meta.label} offer`}>
      <Text style={styles.emoji}>{meta.emoji}</Text>
      <Text style={[theme.type.caption, {color: onImage ? '#FFFFFF' : theme.colors.textPrimary, fontWeight: '800'}]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start'},
  emoji: {fontSize: 12},
});
