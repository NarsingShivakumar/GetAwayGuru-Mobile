import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {PressableScale} from './PressableScale';
import {useTheme} from '../../../theme/useTheme';

export function Chip({label, selected, onPress, icon}: {label: string; selected?: boolean; onPress?: () => void; icon?: React.ReactNode}) {
  const theme = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{selected: !!selected}}
      hitSlop={4}
      style={[
        styles.chip,
        {
          borderRadius: theme.radius.pill,
          backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
        },
      ]}>
      {icon}
      <Text style={[theme.type.label, {color: selected ? theme.colors.onPrimary : theme.colors.textPrimary}]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {minHeight: 40, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1},
});
