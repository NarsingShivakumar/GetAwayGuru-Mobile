import React from 'react';
import {StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import Animated, {Extrapolation, interpolate, useAnimatedStyle} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ArrowRight, Sparkles} from 'lucide-react-native';
import type {HomeSection} from '../../remoteConfig';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {useTheme, useTitles} from '../../../theme/useTheme';
import {withAlpha} from '../../../shared/utils/color';
import {useHomeScroll} from '../utils/HomeScroll';
import {useNavigateActions} from '../hooks/useCtaHandler';
import {useAppSelector} from '../../../store/hooks';
import {FestiveOverlay} from '../../../shared/components/festive/FestiveOverlay';
import {festivePalette} from '../../../shared/utils/festiveMeta';

export const HERO_SEARCH_SPACE = 64;

export function HeroBanner({section}: {section: HomeSection}) {
  const theme = useTheme();
  const titles = useTitles();
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollY = useHomeScroll();
  const {runCta} = useNavigateActions();
  const motif = useAppSelector(s => s.config.config.motif);
  const height = Math.round(Math.min(440, width * 1.05)) + insets.top;
  const bg = section.background;

  const parallax = useAnimatedStyle(() => {
    const y = scrollY?.value ?? 0;
    return {
      transform: [
        {translateY: interpolate(y, [-200, 0, height], [-100, 0, height * 0.45], Extrapolation.CLAMP)},
        {scale: interpolate(y, [-200, 0], [1.35, 1], Extrapolation.CLAMP)},
      ],
    };
  });
  const contentFade = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY?.value ?? 0, [0, height * 0.45], [1, 0], Extrapolation.CLAMP),
  }));

  const gradientStops = bg.kind === 'gradient' ? bg.value : [theme.colors.primary, theme.colors.secondary];

  return (
    <View style={[styles.wrap, {height, marginBottom: theme.spacing.lg, borderBottomLeftRadius: 28, borderBottomRightRadius: 28}]}>
      <Animated.View style={[StyleSheet.absoluteFill, parallax]}>
        {bg.kind === 'image' ? (
          <RemoteImage uri={bg.value} style={StyleSheet.absoluteFill} />
        ) : bg.kind === 'color' ? (
          <View style={[StyleSheet.absoluteFill, {backgroundColor: bg.value}]} />
        ) : (
          <LinearGradient colors={gradientStops} start={{x: 0, y: 0}} end={{x: 1, y: 1}} style={StyleSheet.absoluteFill} />
        )}
      </Animated.View>
      {/* Theme-tinted overlay keeps text readable on any photo and makes campaigns feel distinct. */}
      <LinearGradient
        colors={[withAlpha(theme.colors.primary, 0.35), 'rgba(0,0,0,0.05)', withAlpha(theme.colors.primary, 0.92)]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {/* Festive motif from the backend theme: crackers for Diwali, snow for Christmas, colours for Holi… */}
      <FestiveOverlay motif={motif} width={width} height={height} palette={festivePalette(motif, theme.colors)} />
      <Animated.View style={[styles.content, contentFade]}>
        <View style={[styles.kicker, {backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: theme.radius.pill}]}>
          <Sparkles size={14} color="#FFFFFF" />
          <Text style={[theme.type.caption, styles.kickerText]}>{section.subtitle ?? 'Curated getaways'}</Text>
        </View>
        <Text style={[theme.type.display, styles.title]} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
          {section.title || titles.home}
        </Text>
        {section.cta ? (
          <PressableScale
            onPress={() => runCta(section.cta!)}
            accessibilityRole="button"
            accessibilityLabel={section.cta.label}
            style={[styles.cta, {backgroundColor: theme.colors.accent, borderRadius: theme.radius.pill}]}>
            <Text style={[theme.type.bodyStrong, {color: theme.colors.onAccent}]}>{section.cta.label}</Text>
            <ArrowRight size={18} color={theme.colors.onAccent} />
          </PressableScale>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {overflow: 'hidden', justifyContent: 'flex-end'},
  content: {padding: 20, paddingBottom: 28, gap: 12},
  kicker: {flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6},
  kickerText: {color: '#FFFFFF', fontWeight: '700'},
  title: {color: '#FFFFFF', maxWidth: 340},
  cta: {flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 20, minHeight: 50},
});
