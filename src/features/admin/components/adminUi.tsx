import React, {useCallback, useEffect, useRef, useState} from 'react';
import {StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Animated, {FadeInDown, FadeOutDown} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {AlertCircle, CheckCircle2, ChevronLeft} from 'lucide-react-native';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {useTheme} from '../../../theme/useTheme';

/** Shared admin look: one gradient header, soft cards, pills, segmented controls, toasts. */

export function useCardShadow(): ViewStyle {
  const theme = useTheme();
  return {
    shadowColor: '#000',
    shadowOpacity: theme.isDark ? 0 : 0.08,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: theme.elevation,
  };
}

export function AdminHeader({title, subtitle, back, right, children}: {title: string; subtitle?: string; back?: boolean; right?: React.ReactNode; children?: React.ReactNode}) {
  const theme = useTheme();
  const nav = useNavigation();
  const insets = useSafeAreaInsets();
  const on = theme.colors.onPrimary;
  return (
    <LinearGradient
      colors={[theme.colors.primary, theme.colors.secondary]}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={[styles.header, {paddingTop: insets.top + 10, borderBottomLeftRadius: theme.radius.lg, borderBottomRightRadius: theme.radius.lg}]}>
      <View style={styles.headerRow}>
        {back ? (
          <PressableScale
            onPress={() => nav.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={[styles.iconBtn, {backgroundColor: 'rgba(255,255,255,0.2)'}]}>
            <ChevronLeft size={22} color={on} />
          </PressableScale>
        ) : null}
        <View style={styles.flex}>
          <Text style={[theme.type.title, {color: on}]} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? (
            <Text style={[theme.type.caption, {color: on, opacity: 0.88}]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
      {children}
    </LinearGradient>
  );
}

export function HeaderIconButton({icon, label, onPress}: {icon: React.ReactNode; label: string; onPress: () => void}) {
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={[styles.iconBtn, {backgroundColor: 'rgba(255,255,255,0.2)'}]}>
      {icon}
    </PressableScale>
  );
}

type Tone = 'neutral' | 'good' | 'bad' | 'warn';
export function Pill({label, tone = 'neutral', icon}: {label: string; tone?: Tone; icon?: React.ReactNode}) {
  const theme = useTheme();
  const c = theme.colors;
  const palette: Record<Tone, {bg: string; fg: string}> = {
    neutral: {bg: c.primarySoft, fg: c.primary},
    good: {bg: c.successSoft ?? c.primarySoft, fg: c.success},
    bad: {bg: c.errorSoft, fg: c.error},
    warn: {bg: c.surfaceAlt, fg: c.textPrimary},
  };
  const p = palette[tone];
  return (
    <View style={[styles.pill, {backgroundColor: p.bg}]}>
      {icon}
      <Text style={[theme.type.caption, {color: p.fg, fontWeight: '700'}]}>{label}</Text>
    </View>
  );
}

export function StatCard({label, value, icon, loading}: {label: string; value: string | number | undefined; icon: React.ReactNode; loading?: boolean}) {
  const theme = useTheme();
  const shadow = useCardShadow();
  return (
    <View style={[styles.stat, shadow, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.md}]} accessible accessibilityLabel={`${label}: ${loading ? 'loading' : value ?? 'unknown'}`}>
      <View style={[styles.statIcon, {backgroundColor: theme.colors.primarySoft}]}>{icon}</View>
      <Text style={[theme.type.title, {color: theme.colors.textPrimary}]}>{loading || value === undefined ? '–' : value}</Text>
      <Text style={theme.type.caption} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function SectionCard({icon, title, hint, children, style}: {icon?: React.ReactNode; title: string; hint?: string; children: React.ReactNode; style?: StyleProp<ViewStyle>}) {
  const theme = useTheme();
  const shadow = useCardShadow();
  return (
    <View style={[styles.section, shadow, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg}, style]}>
      <View style={styles.sectionHead}>
        {icon ? <View style={[styles.sectionIcon, {backgroundColor: theme.colors.primarySoft}]}>{icon}</View> : null}
        <View style={styles.flex}>
          <Text style={theme.type.heading} accessibilityRole="header">
            {title}
          </Text>
          {hint ? <Text style={theme.type.caption}>{hint}</Text> : null}
        </View>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

export function Segmented<T extends string>({options, value, onChange, labels}: {options: readonly T[]; value: T; onChange: (v: T) => void; labels: Record<T, string>}) {
  const theme = useTheme();
  return (
    <View style={[styles.segment, {backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.md}]} accessibilityRole="radiogroup">
      {options.map(o => {
        const selected = o === value;
        return (
          <PressableScale
            key={o}
            onPress={() => onChange(o)}
            accessibilityRole="radio"
            accessibilityState={{selected}}
            accessibilityLabel={labels[o]}
            style={[styles.segmentItem, {borderRadius: theme.radius.sm, backgroundColor: selected ? theme.colors.primary : 'transparent'}]}>
            <Text style={[theme.type.label, {color: selected ? theme.colors.onPrimary : theme.colors.textSecondary}]} numberOfLines={1}>
              {labels[o]}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

type FieldProps = Omit<TextInputProps, 'style'> & {label: string; error?: string; prefix?: string; icon?: React.ReactNode; counter?: number};
export function Field({label, error, prefix, icon, counter, multiline, value, ...rest}: FieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const border = error ? theme.colors.error : focused ? theme.colors.primary : theme.colors.border;
  return (
    <View style={styles.field}>
      <View style={styles.fieldLabelRow}>
        <Text style={theme.type.label}>{label}</Text>
        {counter ? (
          <Text style={[theme.type.caption, {color: (value?.length ?? 0) > counter * 0.95 ? theme.colors.error : theme.colors.textSecondary}]}>
            {value?.length ?? 0}/{counter}
          </Text>
        ) : null}
      </View>
      <View style={[styles.inputWrap, {borderColor: border, borderRadius: theme.radius.md, backgroundColor: theme.colors.background, alignItems: multiline ? 'flex-start' : 'center'}]}>
        {icon ? <View style={styles.inputIcon}>{icon}</View> : null}
        {prefix ? <Text style={[theme.type.bodyStrong, styles.prefix, {color: theme.colors.textSecondary}]}>{prefix}</Text> : null}
        <TextInput
          {...rest}
          value={value}
          multiline={multiline}
          accessibilityLabel={label}
          onFocus={e => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={theme.colors.textSecondary}
          style={[theme.type.body, styles.input, {color: theme.colors.textPrimary, minHeight: multiline ? 112 : 50, paddingTop: multiline ? 12 : 0}]}
        />
      </View>
      {error ? (
        <Text style={[theme.type.caption, {color: theme.colors.error}]} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** Bottom action bar that stays above the keyboard-safe area. */
export function ActionBar({children}: {children: React.ReactNode}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return <View style={[styles.actionBar, {backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border, paddingBottom: insets.bottom + 10}]}>{children}</View>;
}

export function useToast() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{text: string; ok: boolean}>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const show = useCallback((text: string, ok = true) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({text, ok});
    timer.current = setTimeout(() => setToast(undefined), 3200);
  }, []);
  const node = toast ? (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(180)}
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[styles.toast, {bottom: insets.bottom + 92, backgroundColor: toast.ok ? theme.colors.textPrimary : theme.colors.error, borderRadius: theme.radius.md}]}>
      {toast.ok ? <CheckCircle2 size={18} color={theme.colors.background} /> : <AlertCircle size={18} color="#fff" />}
      <Text style={[theme.type.bodyStrong, {color: toast.ok ? theme.colors.background : '#fff', flex: 1}]}>{toast.text}</Text>
    </Animated.View>
  ) : null;
  return {show, node};
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  header: {paddingHorizontal: 16, paddingBottom: 18, gap: 14},
  headerRow: {flexDirection: 'row', alignItems: 'center', gap: 12},
  iconBtn: {width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center'},
  pill: {flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start'},
  stat: {flex: 1, padding: 12, gap: 4},
  statIcon: {width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 2},
  section: {padding: 16, gap: 12},
  sectionHead: {flexDirection: 'row', alignItems: 'center', gap: 12},
  sectionIcon: {width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center'},
  sectionBody: {gap: 14},
  segment: {flexDirection: 'row', padding: 4, gap: 4},
  segmentItem: {flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6},
  field: {gap: 6},
  fieldLabelRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  inputWrap: {flexDirection: 'row', borderWidth: 1.5, paddingHorizontal: 12},
  inputIcon: {marginRight: 8, marginTop: 0},
  prefix: {marginRight: 6},
  input: {flex: 1, paddingVertical: 0},
  actionBar: {flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth},
  toast: {position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14},
});
