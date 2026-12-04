import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Minus, Plus} from 'lucide-react-native';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {useTheme} from '../../../theme/useTheme';

export function Stepper({label, hint, value, min, max, onChange}: {label: string; hint?: string; value: number; min: number; max: number; onChange: (v: number) => void}) {
  const theme = useTheme();
  const btn = (disabled: boolean) => [
    styles.btn,
    {borderColor: theme.colors.border, borderRadius: theme.radius.pill, opacity: disabled ? 0.35 : 1},
  ];
  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <Text style={theme.type.bodyStrong}>{label}</Text>
        {hint ? <Text style={theme.type.caption}>{hint}</Text> : null}
      </View>
      <PressableScale
        style={btn(value <= min)}
        onPress={() => value > min && onChange(value - 1)}
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label}`}>
        <Minus size={18} color={theme.colors.textPrimary} />
      </PressableScale>
      <Text style={[theme.type.heading, styles.value]} accessibilityLiveRegion="polite" accessibilityLabel={`${value} ${label}`}>
        {value}
      </Text>
      <PressableScale
        style={btn(value >= max)}
        onPress={() => value < max && onChange(value + 1)}
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label}`}>
        <Plus size={18} color={theme.colors.textPrimary} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8},
  flex: {flex: 1},
  btn: {width: 48, height: 48, borderWidth: 1, alignItems: 'center', justifyContent: 'center'},
  value: {minWidth: 28, textAlign: 'center'},
});
