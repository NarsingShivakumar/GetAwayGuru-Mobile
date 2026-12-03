import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {TicketPercent} from 'lucide-react-native';
import type {HomeSection} from '../../../config/types';
import {PressableScale} from '../../../components/PressableScale';
import {useTheme} from '../../../theme/useTheme';
import {useNavigateActions} from '../useCtaHandler';
import {useOffersQuery} from '../../../api/endpoints';
import {OCCASION_META} from '../../../components/OccasionBadge';

/** Scrolling promotional ribbon (marquee). Respects the OS "reduce motion" setting. */
export function OfferStrip({section}: {section: HomeSection}) {
  const theme = useTheme();
  const {runCta} = useNavigateActions();
  const reduceMotion = useReducedMotion();
  const [textWidth, setTextWidth] = useState(0);
  const x = useSharedValue(0);
  const code = section.items.find(i => i.code)?.code;
  // No campaign coupon pinned by the theme → show whatever offers are live right now.
  const {data: offers} = useOffersQuery(undefined, {skip: !!code});
  const message = section.title;
  const stops = section.background.kind === 'gradient' ? section.background.value : [theme.colors.accent, theme.colors.primary];

  useEffect(() => {
    if (!textWidth || reduceMotion) return;
    x.value = 0;
    x.value = withRepeat(withTiming(-textWidth, {duration: textWidth * 22, easing: Easing.linear}), -1, false);
    return () => cancelAnimation(x);
  }, [textWidth, reduceMotion, x]);

  const marquee = useAnimatedStyle(() => ({transform: [{translateX: x.value}]}));
  const live = offers?.slice(0, 4) ?? [];
  const segment = code || !live.length
    ? `  ✦  ${message}${code ? `  ·  CODE ${code}` : ''}`
    : live.map(o => `   ${OCCASION_META[o.occasion].emoji}  ${o.name} · ${o.label}${o.code ? ` · ${o.code}` : ''}`).join('   ');

  return (
    <PressableScale
      onPress={() => runCta(section.cta ?? {action: 'open_offers'})}
      accessibilityRole="button"
      accessibilityLabel={`${message}${code ? `. Coupon code ${code}` : ''}`}
      style={[styles.wrap, {borderRadius: theme.radius.lg}]}>
      <LinearGradient colors={stops} start={{x: 0, y: 0}} end={{x: 1, y: 0}} style={StyleSheet.absoluteFill} />
      <View style={[styles.iconBox, {backgroundColor: 'rgba(255,255,255,0.22)'}]}>
        <TicketPercent size={22} color="#FFFFFF" />
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.row, marquee]}>
          <Text style={[theme.type.bodyStrong, styles.text]} onLayout={e => setTextWidth(e.nativeEvent.layout.width)} numberOfLines={1}>
            {segment}
          </Text>
          <Text style={[theme.type.bodyStrong, styles.text]} numberOfLines={1}>
            {segment}
          </Text>
          <Text style={[theme.type.bodyStrong, styles.text]} numberOfLines={1}>
            {segment}
          </Text>
        </Animated.View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: {marginHorizontal: 16, minHeight: 56, overflow: 'hidden', flexDirection: 'row', alignItems: 'center'},
  iconBox: {width: 56, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center'},
  track: {flex: 1, overflow: 'hidden'},
  row: {flexDirection: 'row'},
  text: {color: '#FFFFFF'},
});
