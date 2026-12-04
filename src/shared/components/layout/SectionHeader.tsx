import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {ChevronRight} from 'lucide-react-native';
import {useTheme} from '../../../theme/useTheme';

export function SectionHeader({title, subtitle, ctaLabel, onCta, light}: {title: string; subtitle?: string; ctaLabel?: string; onCta?: () => void; light?: boolean}) {
  const theme = useTheme();
  const fg = light ? '#FFFFFF' : theme.colors.textPrimary;
  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <Text style={[theme.type.title, {color: fg}]} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={[theme.type.caption, light && {color: 'rgba(255,255,255,0.85)'}]}>{subtitle}</Text> : null}
      </View>
      {ctaLabel && onCta ? (
        <Pressable onPress={onCta} hitSlop={12} style={styles.cta} accessibilityRole="link" accessibilityLabel={`${ctaLabel}: ${title}`}>
          <Text style={[theme.type.label, {color: light ? '#FFFFFF' : theme.colors.primary}]}>{ctaLabel}</Text>
          <ChevronRight size={16} color={light ? '#FFFFFF' : theme.colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16, marginBottom: 12, gap: 8},
  flex: {flex: 1},
  cta: {flexDirection: 'row', alignItems: 'center', minHeight: 44},
});
