import type {TextStyle} from 'react-native';
import type {ThemeTokens} from '../features/remoteConfig/types/config.types';
import {luminance, readableOn, withAlpha} from '../shared/utils/color';

export type AppTheme = ReturnType<typeof buildTheme>;

/** All screens read colours/sizes from here; nothing campaign-specific is hard-coded. */
export function buildTheme(t: ThemeTokens) {
  const isDark = t.mode ? t.mode === 'dark' : luminance(t.background) < 0.2;
  const colors = {
    primary: t.primary,
    secondary: t.secondary,
    accent: t.accent,
    background: t.background,
    surface: t.surface,
    surfaceAlt: t.surfaceAlt ?? withAlpha(t.primary, isDark ? 0.18 : 0.08),
    textPrimary: t.textPrimary,
    textSecondary: t.textSecondary,
    error: t.error,
    success: t.success,
    onPrimary: t.onPrimary ?? readableOn(t.primary),
    onAccent: readableOn(t.accent),
    border: t.border ?? withAlpha(t.textPrimary, 0.12),
    skeleton: withAlpha(t.textPrimary, isDark ? 0.12 : 0.07),
    scrim: 'rgba(0,0,0,0.45)',
    imageText: '#FFFFFF',
    primarySoft: withAlpha(t.primary, isDark ? 0.22 : 0.12),
    accentSoft: withAlpha(t.accent, isDark ? 0.25 : 0.16),
    errorSoft: withAlpha(t.error, 0.12),
    successSoft: withAlpha(t.success, 0.14),
  };
  const ff = t.typography.fontFamily ? {fontFamily: t.typography.fontFamily} : {};
  const type = {
    display: {...ff, fontSize: t.typography.display, fontWeight: '800', letterSpacing: -0.6, color: colors.textPrimary} as TextStyle,
    title: {...ff, fontSize: t.typography.title, fontWeight: '800', letterSpacing: -0.3, color: colors.textPrimary} as TextStyle,
    heading: {...ff, fontSize: t.typography.heading, fontWeight: '700', color: colors.textPrimary} as TextStyle,
    body: {...ff, fontSize: t.typography.body, fontWeight: '400', color: colors.textPrimary, lineHeight: t.typography.body * 1.45} as TextStyle,
    bodyStrong: {...ff, fontSize: t.typography.body, fontWeight: '700', color: colors.textPrimary} as TextStyle,
    caption: {...ff, fontSize: t.typography.caption, fontWeight: '500', color: colors.textSecondary} as TextStyle,
    label: {...ff, fontSize: t.typography.caption + 1, fontWeight: '700', color: colors.textPrimary, letterSpacing: 0.2} as TextStyle,
  };
  return {isDark, colors, spacing: t.spacing, radius: t.radius, type, elevation: isDark ? 0 : 3};
}
