import React from 'react';
import {StyleSheet, Switch, Text, TextInput, View, type TextInputProps} from 'react-native';
import {Chip} from '../../../shared/components/ui/Chip';
import {DateStrip} from '../../booking';
import {useTheme} from '../../../theme/useTheme';
import {isColor} from '../../remoteConfig';
import {addDays, dayOf, istStart, todayIso} from '../../../shared/utils/dates';

/** Small admin form primitives; all colours come from the active theme. */
export function Group({title, hint, children}: {title: string; hint?: string; children: React.ReactNode}) {
  const theme = useTheme();
  return (
    <View style={[styles.group, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg}]}>
      <Text style={theme.type.heading} accessibilityRole="header">
        {title}
      </Text>
      {hint ? <Text style={theme.type.caption}>{hint}</Text> : null}
      <View style={styles.groupBody}>{children}</View>
    </View>
  );
}

export function Choice<T extends string>({options, value, onChange, labels}: {options: readonly T[]; value: T; onChange: (v: T) => void; labels?: Partial<Record<T, string>>}) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      {options.map(o => (
        <Chip key={o} label={labels?.[o] ?? o} selected={o === value} onPress={() => onChange(o)} />
      ))}
    </View>
  );
}

export function Input({label, error, ...rest}: Omit<TextInputProps, 'style'> & {label: string; error?: string}) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <Text style={theme.type.label}>{label}</Text>
      <TextInput
        {...rest}
        accessibilityLabel={label}
        placeholderTextColor={theme.colors.textSecondary}
        style={[theme.type.body, styles.input, {borderColor: error ? theme.colors.error : theme.colors.border, borderRadius: theme.radius.md, color: theme.colors.textPrimary, backgroundColor: theme.colors.background}]}
      />
      {error ? <Text style={[theme.type.caption, {color: theme.colors.error}]}>{error}</Text> : null}
    </View>
  );
}

/** Optional number: empty string ↔ null. */
export function NumberInput({label, value, onChange, suffix}: {label: string; value: number | null | undefined; onChange: (v: number | null) => void; suffix?: string}) {
  return (
    <Input
      label={suffix ? `${label} (${suffix})` : label}
      value={value == null ? '' : String(value)}
      onChangeText={t => {
        const clean = t.replace(/[^0-9.]/g, '');
        onChange(clean === '' ? null : Number(clean));
      }}
      keyboardType="decimal-pad"
    />
  );
}

export function ColorInput({label, value, onChange}: {label: string; value: string; onChange: (v: string) => void}) {
  const theme = useTheme();
  const valid = isColor(value);
  return (
    <View style={styles.colorRow}>
      <View style={[styles.swatch, {backgroundColor: valid ? value : 'transparent', borderColor: theme.colors.border}]} />
      <View style={styles.flex}>
        <Input label={label} value={value} onChangeText={t => onChange(t.trim())} autoCapitalize="none" maxLength={9} error={valid ? undefined : 'Use #RRGGBB'} />
      </View>
    </View>
  );
}

export function ToggleRow({label, hint, value, onChange}: {label: string; hint?: string; value: boolean; onChange: (v: boolean) => void}) {
  const theme = useTheme();
  return (
    <View style={styles.toggle}>
      <View style={styles.flex}>
        <Text style={theme.type.bodyStrong}>{label}</Text>
        {hint ? <Text style={theme.type.caption}>{hint}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label} trackColor={{true: theme.colors.primary, false: theme.colors.border}} />
    </View>
  );
}


export function WindowPicker({startsAt, endsAt, onChange}: {startsAt?: string | null; endsAt?: string | null; onChange: (w: {startsAt: string | null; endsAt: string | null}) => void}) {
  const theme = useTheme();
  const enabled = !!startsAt && !!endsAt;
  const start = dayOf(startsAt);
  const end = dayOf(endsAt);
  return (
    <View style={styles.groupBody}>
      <ToggleRow
        label="Schedule a campaign window"
        hint="Activates and ends automatically (IST)"
        value={enabled}
        onChange={on => onChange(on ? {startsAt: istStart(addDays(todayIso(), 1)), endsAt: istStart(addDays(todayIso(), 8))} : {startsAt: null, endsAt: null})}
      />
      {enabled && start && end ? (
        <>
          <Text style={theme.type.label}>Starts</Text>
          <View style={styles.bleed}>
            <DateStrip value={start} minDate={todayIso()} days={420} rangeEnd={end} onChange={d => onChange({startsAt: istStart(d), endsAt: d >= end ? istStart(addDays(d, 1)) : endsAt!})} />
          </View>
          <Text style={theme.type.label}>Ends (exclusive)</Text>
          <View style={styles.bleed}>
            <DateStrip value={end} minDate={addDays(start, 1)} days={420} onChange={d => onChange({startsAt: startsAt!, endsAt: istStart(d)})} />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  group: {padding: 16, borderWidth: StyleSheet.hairlineWidth, gap: 4},
  groupBody: {gap: 12, marginTop: 8},
  wrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  field: {gap: 6},
  input: {minHeight: 50, borderWidth: 1.5, paddingHorizontal: 14},
  colorRow: {flexDirection: 'row', alignItems: 'flex-start', gap: 10},
  swatch: {width: 40, height: 40, borderRadius: 20, borderWidth: 1, marginTop: 26},
  toggle: {flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48},
  bleed: {marginHorizontal: -16},
});
