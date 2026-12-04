import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {scheduleOnRN} from 'react-native-worklets';
import LinearGradient from 'react-native-linear-gradient';
import {Compass} from 'lucide-react-native';
import {useTheme} from '../../../theme/useTheme';

const WORD_A = 'GetAway'.split('');
const WORD_B = 'Guru'.split('');
const LETTER_STEP_MS = 55;
const INTRO_MS = 1500;

type Props = {
  /** App is ready to show. The splash plays its exit once the intro has finished. */
  ready: boolean;
  /** Called after the exit animation, so the caller can unmount the splash. */
  onDone: () => void;
};

/** One letter that rises and fades in after a delay. */
function Letter({char, index, color, shown, reduce}: {char: string; index: number; color: string; shown: boolean; reduce: boolean}) {
  const theme = useTheme();
  const t = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) return;
    t.value = withDelay(500 + index * LETTER_STEP_MS, withTiming(shown ? 1 : 0, {duration: 420, easing: Easing.out(Easing.cubic)}));
  }, [index, reduce, shown, t]);
  const style = useAnimatedStyle(() => ({opacity: t.value, transform: [{translateY: (1 - t.value) * 18}]}));
  return <Animated.Text style={[theme.type.display, {color}, style]}>{char}</Animated.Text>;
}

/** A soft ring that expands from the logo and fades out, repeating. */
function Ring({delay, color, reduce}: {delay: number; color: string; reduce: boolean}) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    p.value = withDelay(delay, withRepeat(withTiming(1, {duration: 2200, easing: Easing.out(Easing.quad)}), -1, false));
    return () => cancelAnimation(p);
  }, [delay, p, reduce]);
  const style = useAnimatedStyle(() => ({opacity: (1 - p.value) * 0.45, transform: [{scale: 0.8 + p.value * 1.9}]}));
  if (reduce) return null;
  return <Animated.View pointerEvents="none" style={[styles.ring, {borderColor: color}, style]} />;
}

function Dot({index, color, reduce}: {index: number; color: string; reduce: boolean}) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    p.value = withDelay(
      900 + index * 160,
      withRepeat(withSequence(withTiming(1, {duration: 380}), withTiming(0, {duration: 380})), -1, false),
    );
    return () => cancelAnimation(p);
  }, [index, p, reduce]);
  const style = useAnimatedStyle(() => ({opacity: 0.35 + p.value * 0.65, transform: [{translateY: -p.value * 6}]}));
  return <Animated.View style={[styles.dot, {backgroundColor: color}, style]} />;
}

/**
 * Branded startup screen: the logo mark springs in with expanding rings, the wordmark
 * reveals letter by letter, a tagline fades in, then the whole screen scales up and
 * fades away once the app is ready. Respects Reduce Motion (static logo, short fade).
 */
export function SplashScreen({ready, onDone}: Props) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const {primary, secondary, accent, onPrimary} = theme.colors;

  const logo = useSharedValue(reduce ? 1 : 0);
  const tagline = useSharedValue(reduce ? 1 : 0);
  const exit = useSharedValue(0);
  const intro = useSharedValue(reduce ? 1 : 0);

  useEffect(() => {
    if (reduce) {
      intro.value = withDelay(300, withTiming(1, {duration: 1}));
      return;
    }
    logo.value = withSpring(1, {damping: 11, stiffness: 120, mass: 0.9});
    tagline.value = withDelay(1100, withTiming(1, {duration: 450}));
    intro.value = withDelay(INTRO_MS, withTiming(1, {duration: 1}));
  }, [intro, logo, reduce, tagline]);

  // Exit only after both: the app is ready and the intro has had time to play.
  useEffect(() => {
    if (!ready) return;
    const wait = reduce ? 300 : INTRO_MS;
    const id = setTimeout(() => {
      exit.value = withTiming(1, {duration: reduce ? 150 : 420, easing: Easing.inOut(Easing.cubic)}, finished => {
        if (finished) scheduleOnRN(onDone);
      });
    }, wait);
    return () => clearTimeout(id);
  }, [exit, onDone, ready, reduce]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logo.value,
    transform: [{scale: (0.4 + logo.value * 0.6) * (1 + exit.value * 0.35)}, {rotate: `${(1 - logo.value) * -25}deg`}],
  }));
  const taglineStyle = useAnimatedStyle(() => ({opacity: tagline.value, transform: [{translateY: (1 - tagline.value) * 8}]}));
  const rootStyle = useAnimatedStyle(() => ({opacity: 1 - exit.value}));
  const contentStyle = useAnimatedStyle(() => ({transform: [{scale: 1 + exit.value * 0.08}]}));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, rootStyle]}
      pointerEvents={ready ? 'none' : 'auto'}
      accessibilityLabel="GetAwayGuru is starting"
      accessibilityLiveRegion="polite">
      <LinearGradient colors={[primary, secondary]} start={{x: 0.1, y: 0}} end={{x: 0.9, y: 1}} style={styles.fill}>
        <Animated.View style={[styles.center, contentStyle]}>
          <View style={styles.logoWrap}>
            <Ring delay={600} color={onPrimary} reduce={reduce} />
            <Ring delay={1300} color={accent} reduce={reduce} />
            <Animated.View style={[styles.logo, {backgroundColor: accent}, logoStyle]}>
              <Compass size={44} color={theme.colors.onAccent} strokeWidth={2.2} />
            </Animated.View>
          </View>

          <View style={styles.word} accessibilityRole="header">
            {WORD_A.map((c, i) => (
              <Letter key={`a${i}`} char={c} index={i} color={onPrimary} shown reduce={reduce} />
            ))}
            {WORD_B.map((c, i) => (
              <Letter key={`b${i}`} char={c} index={WORD_A.length + i} color={accent} shown reduce={reduce} />
            ))}
          </View>

          <Animated.View style={taglineStyle}>
            <Text style={[theme.type.body, {color: onPrimary, opacity: 0.85, letterSpacing: 0.4}]}>Find your next getaway</Text>
          </Animated.View>
        </Animated.View>

        <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {[0, 1, 2].map(i => (
            <Dot key={i} index={i} color={onPrimary} reduce={reduce} />
          ))}
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  center: {alignItems: 'center', gap: 22},
  logoWrap: {width: 96, height: 96, alignItems: 'center', justifyContent: 'center'},
  logo: {width: 96, height: 96, borderRadius: 30, alignItems: 'center', justifyContent: 'center'},
  ring: {position: 'absolute', width: 96, height: 96, borderRadius: 48, borderWidth: 2},
  word: {flexDirection: 'row', alignItems: 'flex-end'},
  dots: {position: 'absolute', bottom: 64, flexDirection: 'row', gap: 8},
  dot: {width: 8, height: 8, borderRadius: 4},
});
