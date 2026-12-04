import React, {memo, useEffect, useMemo} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import {Flame, Sparkle} from 'lucide-react-native';
import type {Motif} from '../../../features/remoteConfig/types/config.types';

/**
 * Decorative festive animations driven by the theme's `motif` (from the backend).
 * Pure presentation: pointer-events none, hidden from screen readers, off when Reduce Motion is on.
 * Every particle animates on the UI thread (Reanimated) so scrolling stays smooth.
 */
export type Intensity = 'ambient' | 'celebration';
type Props = {motif: Motif; width: number; height: number; intensity?: Intensity; palette: string[]};

/** Deterministic PRNG so particle layout is stable across re-renders. */
function rng(seed: number) {
  let a = seed >>> 0; // eslint-disable-line no-bitwise
  return () => {
    /* eslint-disable no-bitwise */
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    /* eslint-enable no-bitwise */
  };
}

/** 0→1 progress, looping forever after an initial delay. */
function useLoop(duration: number, delay: number, easing = Easing.linear) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, {duration, easing}), -1, false));
    return () => cancelAnimation(p);
  }, [p, duration, delay, easing]);
  return p;
}

// ---------------------------------------------------------------- fireworks (crackers)
type BurstSpec = {x: number; y: number; color: string; delay: number; radius: number; count: number; period: number};

const Spark = memo(function SparkView({p, angle, radius, color, size}: {p: SharedValue<number>; angle: number; radius: number; color: string; size: number}) {
  const style = useAnimatedStyle(() => {
    // 0–0.18: rocket rises (hidden here), 0.18–1: burst expands with gravity and fades.
    const b = interpolate(p.value, [0.18, 1], [0, 1], 'clamp');
    const ease = 1 - Math.pow(1 - b, 3);
    return {
      opacity: b <= 0 ? 0 : interpolate(b, [0, 0.08, 0.7, 1], [0, 1, 0.9, 0]),
      transform: [
        {translateX: Math.cos(angle) * radius * ease},
        {translateY: Math.sin(angle) * radius * ease + 38 * b * b},
        {scale: interpolate(b, [0, 0.15, 1], [0.4, 1.2, 0.5])},
      ],
    };
  });
  return <Animated.View style={[styles.dot, {width: size, height: size, borderRadius: size / 2, backgroundColor: color, shadowColor: color}, style]} />;
});

const Burst = memo(function BurstView({spec, height}: {spec: BurstSpec; height: number}) {
  const p = useLoop(spec.period, spec.delay, Easing.linear);
  const rocket = useAnimatedStyle(() => {
    const r = interpolate(p.value, [0, 0.18], [0, 1], 'clamp');
    return {
      opacity: p.value < 0.18 ? 1 : 0,
      transform: [{translateY: interpolate(r, [0, 1], [height - spec.y, 0])}],
    };
  });
  const flash = useAnimatedStyle(() => {
    const f = interpolate(p.value, [0.18, 0.24, 0.4], [0, 1, 0], 'clamp');
    return {opacity: f * 0.8, transform: [{scale: 0.4 + f * 1.6}]};
  });
  const angles = useMemo(() => Array.from({length: spec.count}, (_, i) => (i / spec.count) * Math.PI * 2), [spec.count]);
  return (
    <View style={[styles.anchor, {left: spec.x, top: spec.y}]}>
      <Animated.View style={[styles.rocket, {backgroundColor: spec.color}, rocket]} />
      <Animated.View style={[styles.flash, {backgroundColor: spec.color}, flash]} />
      {angles.map((a, i) => (
        <Spark key={i} p={p} angle={a} radius={spec.radius * (i % 2 ? 0.72 : 1)} color={i % 3 === 0 ? '#FFFFFF' : spec.color} size={i % 2 ? 4 : 5} />
      ))}
    </View>
  );
});

function Fireworks({width, height, palette, intensity}: Omit<Props, 'motif'>) {
  const bursts = useMemo(() => {
    const r = rng(7);
    const n = intensity === 'celebration' ? 7 : 3;
    return Array.from({length: n}, (_, i): BurstSpec => ({
      x: width * (0.12 + r() * 0.76),
      y: height * (0.1 + r() * (intensity === 'celebration' ? 0.45 : 0.3)),
      color: palette[i % palette.length],
      delay: i * (intensity === 'celebration' ? 280 : 900) + r() * 300,
      radius: (intensity === 'celebration' ? 70 : 48) + r() * 30,
      count: intensity === 'celebration' ? 16 : 12,
      period: 2200 + r() * 900,
    }));
  }, [width, height, palette, intensity]);
  return (
    <>
      {bursts.map((b, i) => (
        <Burst key={i} spec={b} height={height} />
      ))}
    </>
  );
}

// ---------------------------------------------------------------- falling things (snow, confetti, rain)
type Faller = {x: number; size: number; color: string; duration: number; delay: number; drift: number; spin: number; kind: 'snow' | 'confetti' | 'rain'};

const FallingPiece = memo(function FallingPieceView({f, height}: {f: Faller; height: number}) {
  const p = useLoop(f.duration, f.delay);
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.05, 0.9, 1], [0, 1, 1, 0]),
    transform: [
      {translateY: -30 + (height + 60) * p.value},
      {translateX: Math.sin(p.value * Math.PI * 2 * (f.kind === 'rain' ? 0 : 1.5)) * f.drift + (f.kind === 'rain' ? -18 * p.value : 0)},
      {rotate: `${f.spin * p.value}deg`},
      {rotateX: f.kind === 'confetti' ? `${p.value * 900}deg` : '0deg'},
    ],
  }));
  const shape =
    f.kind === 'snow'
      ? {width: f.size, height: f.size, borderRadius: f.size / 2, backgroundColor: f.color, shadowColor: '#FFFFFF', shadowOpacity: 0.9, shadowRadius: 3}
      : f.kind === 'rain'
      ? {width: 1.5, height: f.size * 4, borderRadius: 1, backgroundColor: f.color}
      : {width: f.size * 0.6, height: f.size, borderRadius: 1.5, backgroundColor: f.color};
  return <Animated.View style={[styles.faller, {left: f.x}, shape, style]} />;
});

function Falling({width, height, palette, intensity, kind}: Omit<Props, 'motif'> & {kind: Faller['kind']}) {
  const pieces = useMemo(() => {
    const r = rng(kind === 'snow' ? 11 : kind === 'rain' ? 5 : 23);
    const n = (intensity === 'celebration' ? 2 : 1) * (kind === 'snow' ? 22 : kind === 'rain' ? 26 : 28);
    return Array.from({length: n}, (_, i): Faller => ({
      x: r() * width,
      size: kind === 'snow' ? 3 + r() * 5 : kind === 'rain' ? 4 + r() * 4 : 7 + r() * 6,
      color: kind === 'snow' ? 'rgba(255,255,255,0.95)' : kind === 'rain' ? 'rgba(220,235,255,0.6)' : palette[i % palette.length],
      duration: kind === 'snow' ? 6500 + r() * 6000 : kind === 'rain' ? 900 + r() * 500 : 3200 + r() * 2200,
      delay: r() * (kind === 'rain' ? 1200 : 4000),
      drift: kind === 'snow' ? 8 + r() * 16 : 14 + r() * 20,
      spin: kind === 'confetti' ? (r() > 0.5 ? 1 : -1) * (360 + r() * 540) : 0,
      kind,
    }));
  }, [width, palette, intensity, kind]);
  return (
    <>
      {pieces.map((f, i) => (
        <FallingPiece key={i} f={f} height={height} />
      ))}
    </>
  );
}

// ---------------------------------------------------------------- Holi colour clouds
const ColourCloud = memo(function ColourCloudView({x, y, size, color, delay}: {x: number; y: number; size: number; color: string; delay: number}) {
  const p = useLoop(2600, delay, Easing.out(Easing.quad));
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.2, 1], [0, 0.55, 0]),
    transform: [{scale: interpolate(p.value, [0, 1], [0.2, 1.4])}],
  }));
  return <Animated.View style={[styles.cloud, {left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: color}, style]} />;
});

function Colours({width, height, palette, intensity}: Omit<Props, 'motif'>) {
  const clouds = useMemo(() => {
    const r = rng(31);
    const n = intensity === 'celebration' ? 14 : 7;
    return Array.from({length: n}, (_, i) => ({x: r() * width, y: r() * height * 0.85, size: 70 + r() * 90, color: palette[i % palette.length], delay: i * 380}));
  }, [width, height, palette, intensity]);
  return (
    <>
      {clouds.map((c, i) => (
        <ColourCloud key={i} {...c} />
      ))}
      <Falling width={width} height={height} palette={palette} intensity="ambient" kind="confetti" />
    </>
  );
}

// ---------------------------------------------------------------- twinkling sparkles
const Twinkle = memo(function TwinkleView({x, y, size, color, delay}: {x: number; y: number; size: number; color: string; delay: number}) {
  const p = useLoop(1800, delay, Easing.inOut(Easing.quad));
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.5, 1], [0, 1, 0]),
    transform: [{scale: interpolate(p.value, [0, 0.5, 1], [0.3, 1, 0.3])}, {rotate: `${p.value * 90}deg`}],
  }));
  return (
    <Animated.View style={[styles.abs, {left: x, top: y}, style]}>
      <Sparkle size={size} color={color} fill={color} />
    </Animated.View>
  );
});

function Sparkles({width, height, palette, intensity}: Omit<Props, 'motif'>) {
  const stars = useMemo(() => {
    const r = rng(43);
    const n = intensity === 'celebration' ? 26 : 12;
    return Array.from({length: n}, (_, i) => ({x: r() * (width - 20), y: r() * (height - 20), size: 10 + r() * 14, color: i % 3 === 0 ? '#FFFFFF' : palette[i % palette.length], delay: r() * 2400}));
  }, [width, height, palette, intensity]);
  return (
    <>
      {stars.map((s, i) => (
        <Twinkle key={i} {...s} />
      ))}
    </>
  );
}

// ---------------------------------------------------------------- floating diyas
const DiyaLamp = memo(function DiyaLampView({x, height, delay, base, duration}: {x: number; height: number; delay: number; base: string; duration: number}) {
  const p = useLoop(duration, delay);
  const flicker = useLoop(380, delay % 380, Easing.inOut(Easing.sin));
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.1, 0.85, 1], [0, 1, 1, 0]),
    transform: [{translateY: height + 20 - (height + 60) * p.value}, {translateX: Math.sin(p.value * Math.PI * 3) * 10}],
  }));
  const flame = useAnimatedStyle(() => ({transform: [{scale: 0.85 + flicker.value * 0.3}]}));
  return (
    <Animated.View style={[styles.abs, {left: x}, style]}>
      <View style={styles.glow} />
      <Animated.View style={flame}>
        <Flame size={16} color="#FFB703" fill="#FFD166" />
      </Animated.View>
      <View style={[styles.diyaBase, {backgroundColor: base}]} />
    </Animated.View>
  );
});

function Diyas({width, height, palette, intensity}: Omit<Props, 'motif'>) {
  const lamps = useMemo(() => {
    const r = rng(59);
    const n = intensity === 'celebration' ? 12 : 6;
    return Array.from({length: n}, (_, i) => ({x: r() * (width - 24), delay: i * 900 + r() * 600, base: palette[i % palette.length], duration: 7000 + r() * 4000}));
  }, [width, palette, intensity]);
  return (
    <>
      {lamps.map((l, i) => (
        <DiyaLamp key={i} {...l} height={height} />
      ))}
      <Sparkles width={width} height={height} palette={['#FFD166', '#FFB703']} intensity="ambient" />
    </>
  );
}

// ---------------------------------------------------------------- sun glow
function Sun({width}: {width: number}) {
  const p = useLoop(24000, 0);
  const pulse = useLoop(3000, 0, Easing.inOut(Easing.sin));
  const rays = useAnimatedStyle(() => ({transform: [{rotate: `${p.value * 360}deg`}]}));
  const glow = useAnimatedStyle(() => ({opacity: 0.35 + pulse.value * 0.2, transform: [{scale: 0.95 + pulse.value * 0.1}]}));
  return (
    <View style={[styles.abs, {left: width - 150, top: -40, width: 200, height: 200}]}>
      <Animated.View style={[styles.sunGlow, glow]} />
      <Animated.View style={[StyleSheet.absoluteFill, rays]}>
        {Array.from({length: 12}, (_, i) => (
          <View key={i} style={[styles.ray, {transform: [{rotate: `${i * 30}deg`}, {translateY: -70}]}]} />
        ))}
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------- public component
export const FestiveOverlay = memo(function FestiveOverlayView({motif, width, height, intensity = 'ambient', palette}: Props) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion || motif === 'none' || width <= 0 || height <= 0) return null;
  const common = {width, height, palette, intensity};
  return (
    <View style={[StyleSheet.absoluteFill, styles.clip]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {motif === 'fireworks' ? <Fireworks {...common} /> : null}
      {motif === 'snowfall' ? <Falling {...common} kind="snow" /> : null}
      {motif === 'confetti' ? <Falling {...common} kind="confetti" /> : null}
      {motif === 'rain' ? <Falling {...common} kind="rain" /> : null}
      {motif === 'colours' ? <Colours {...common} /> : null}
      {motif === 'sparkles' ? <Sparkles {...common} /> : null}
      {motif === 'diya' ? <Diyas {...common} /> : null}
      {motif === 'sun' ? <Sun width={width} /> : null}
    </View>
  );
});

export {CELEBRATION_MOTIFS, festivePalette} from '../../utils/festiveMeta';

const styles = StyleSheet.create({
  clip: {overflow: 'hidden'},
  abs: {position: 'absolute'},
  anchor: {position: 'absolute', width: 0, height: 0, alignItems: 'center', justifyContent: 'center'},
  dot: {position: 'absolute', shadowOpacity: 0.9, shadowRadius: 4, shadowOffset: {width: 0, height: 0}},
  rocket: {position: 'absolute', width: 3, height: 12, borderRadius: 2},
  flash: {position: 'absolute', width: 26, height: 26, borderRadius: 13},
  faller: {position: 'absolute', top: 0},
  cloud: {position: 'absolute'},
  glow: {position: 'absolute', top: -6, left: -8, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,183,3,0.25)'},
  diyaBase: {width: 18, height: 8, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, marginTop: -3, marginLeft: -1},
  sunGlow: {position: 'absolute', left: 40, top: 40, width: 120, height: 120, borderRadius: 60, backgroundColor: '#FFD166'},
  ray: {position: 'absolute', left: 98, top: 85, width: 4, height: 30, borderRadius: 2, backgroundColor: 'rgba(255,209,102,0.55)'},
});
