import React from 'react';
import {ActivityIndicator, StyleSheet, Text, View, type StyleProp, type ViewStyle} from 'react-native';
import {PressableScale} from './PressableScale';
import {useTheme} from '../../../theme/useTheme';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function Button({label, onPress, variant = 'primary', loading, disabled, icon, style, accessibilityHint}: Props) {
  const theme = useTheme();
  const c = theme.colors;
  const palettes: Record<NonNullable<Props['variant']>, Record<'bg' | 'fg' | 'border', string>> = {
    primary: {bg: c.primary, fg: c.onPrimary, border: c.primary},
    secondary: {bg: c.primarySoft, fg: c.primary, border: 'transparent'},
    ghost: {bg: 'transparent', fg: c.primary, border: c.border},
    danger: {bg: c.errorSoft, fg: c.error, border: 'transparent'},
  };
  const palette = palettes[variant];
  const inactive = disabled || loading;
  return (
    <PressableScale
      onPress={inactive ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{disabled: !!inactive, busy: !!loading}}
      style={[
        styles.base,
        {backgroundColor: palette.bg, borderColor: palette.border, borderRadius: theme.radius.md, opacity: disabled ? 0.5 : 1},
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text style={[theme.type.bodyStrong, {color: palette.fg}]} maxFontSizeMultiplier={1.4} numberOfLines={1}>
            {label}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {minHeight: 52, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8},
});
