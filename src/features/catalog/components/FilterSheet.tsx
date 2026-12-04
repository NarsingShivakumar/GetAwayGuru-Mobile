import React, {useEffect, useState} from 'react';
import {BackHandler, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSpring, withTiming} from 'react-native-reanimated';
import {GestureDetector, usePanGesture} from 'react-native-gesture-handler';
import {scheduleOnRN} from 'react-native-worklets';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Button} from '../../../shared/components/ui/Button';
import {Chip} from '../../../shared/components/ui/Chip';
import {useTheme} from '../../../theme/useTheme';
import type {PackageCategory} from '../types/catalog.types';
import {CATEGORY_LABEL} from '../utils/listing';

export const BUDGETS = [
  {key: 'p1', label: 'Under ₹15k', min: undefined, max: 15000},
  {key: 'p2', label: '₹15k – 30k', min: 15000, max: 30000},
  {key: 'p3', label: '₹30k – 60k', min: 30000, max: 60000},
  {key: 'p4', label: '₹60k+', min: 60000, max: undefined},
] as const;

export const CATEGORIES: PackageCategory[] = ['affordable', 'luxury', 'coupleFriendly'];

export type Filters = {
  budget?: (typeof BUDGETS)[number]['key'];
  category?: PackageCategory;
};

export const EMPTY_FILTERS: Filters = {};

export const activeFilterCount = (f: Filters) => (f.budget ? 1 : 0) + (f.category ? 1 : 0);

type Props = {visible: boolean; value: Filters; onApply: (f: Filters) => void; onClose: () => void};

/** Gesture-driven bottom sheet: drag the handle/header down to dismiss. */
export function FilterSheet({visible, value, onApply, onClose}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {height} = useWindowDimensions();
  const sheetH = Math.min(height * 0.82, 640);
  const [draft, setDraft] = useState<Filters>(value);
  const [mounted, setMounted] = useState(visible);
  const y = useSharedValue(sheetH);
  const backdrop = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setDraft(value);
      setMounted(true);
      y.value = withSpring(0, {damping: 22, stiffness: 220});
      backdrop.value = withTiming(1, {duration: 220});
    } else {
      y.value = withTiming(sheetH, {duration: 220}, done => {
        if (done) scheduleOnRN(setMounted, false);
      });
      backdrop.value = withTiming(0, {duration: 200});
    }
  }, [visible, sheetH, value, y, backdrop]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const pan = usePanGesture({
    onUpdate: e => {
      'worklet';
      y.value = Math.max(0, e.translationY);
    },
    onDeactivate: e => {
      'worklet';
      if (e.translationY > sheetH * 0.25 || e.velocityY > 900) {
        scheduleOnRN(onClose);
      } else {
        y.value = withSpring(0, {damping: 22, stiffness: 220});
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({transform: [{translateY: y.value}]}));
  const backdropStyle = useAnimatedStyle(() => ({opacity: backdrop.value}));

  if (!mounted) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, {backgroundColor: theme.colors.scrim}, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close filters" />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[styles.sheet, {height: sheetH + insets.bottom, backgroundColor: theme.colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28}, sheetStyle]}>
        <GestureDetector gesture={pan}>
          <View style={styles.grabArea}>
            <View style={[styles.handle, {backgroundColor: theme.colors.border}]} />
            <View style={styles.titleRow}>
              <Text style={theme.type.title} accessibilityRole="header">
                Filters
              </Text>
              <Pressable onPress={() => setDraft(EMPTY_FILTERS)} hitSlop={12} accessibilityRole="button" style={styles.reset}>
                <Text style={[theme.type.label, {color: theme.colors.primary}]}>Reset</Text>
              </Pressable>
            </View>
          </View>
        </GestureDetector>
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <Text style={[theme.type.heading, styles.groupTitle]}>Budget per person</Text>
          <View style={styles.wrap}>
            {BUDGETS.map(b => (
              <Chip key={b.key} label={b.label} selected={draft.budget === b.key} onPress={() => setDraft(d => ({...d, budget: d.budget === b.key ? undefined : b.key}))} />
            ))}
          </View>
          <Text style={[theme.type.heading, styles.groupTitle]}>Trip style</Text>
          <View style={styles.wrap}>
            {CATEGORIES.map(c => (
              <Chip key={c} label={CATEGORY_LABEL[c]} selected={draft.category === c} onPress={() => setDraft(d => ({...d, category: d.category === c ? undefined : c}))} />
            ))}
          </View>
        </ScrollView>
        <View style={[styles.footer, {paddingBottom: insets.bottom + 12, borderTopColor: theme.colors.border}]}>
          <Button label="Show results" onPress={() => onApply(draft)} style={styles.flex} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden'},
  grabArea: {paddingTop: 10, paddingHorizontal: 20},
  handle: {width: 44, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 12},
  titleRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 8},
  reset: {minHeight: 44, justifyContent: 'center'},
  body: {paddingHorizontal: 20, paddingBottom: 24},
  groupTitle: {marginTop: 18, marginBottom: 10},
  wrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  footer: {paddingHorizontal: 20, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row'},
  flex: {flex: 1},
});
