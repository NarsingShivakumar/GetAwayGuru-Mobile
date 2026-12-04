import React, {useCallback, useEffect, useRef, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Animated, {FadeIn, FadeInDown, FadeOutDown, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {Compass, Heart} from 'lucide-react-native';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {GradientHeader} from '../../../shared/components/layout/GradientHeader';
import {Button} from '../../../shared/components/ui/Button';
import type {RootStackParamList} from '../../../navigation/navigation.types';
import {useTheme, useTitles} from '../../../theme/useTheme';
import {withAlpha} from '../../../shared/utils/color';
import {plural} from '../../../shared/utils/format';
import {toggleWish, type WishItem} from '../slices/wishlistSlice';
import {WishTile} from '../components/WishTile';

const UNDO_MS = 4000;

/** Heart that beats gently while the list is empty. */
function BeatingHeart() {
  const theme = useTheme();
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(withSequence(withTiming(1.18, {duration: 650}), withTiming(1, {duration: 650}), withDelay(500, withTiming(1, {duration: 1}))), -1);
  }, [scale]);
  const style = useAnimatedStyle(() => ({transform: [{scale: scale.value}]}));
  return (
    <Animated.View style={style}>
      <LinearGradient colors={[theme.colors.primarySoft, withAlpha(theme.colors.accent, 0.3)]} style={styles.emptyCircle}>
        <Heart size={44} color="#FF4D6D" fill="#FF4D6D" />
      </LinearGradient>
    </Animated.View>
  );
}

export function WishlistScreen() {
  const theme = useTheme();
  const titles = useTitles();
  const dispatch = useAppDispatch();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {items, recent} = useAppSelector(s => s.wishlist);
  const [undo, setUndo] = useState<WishItem | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);
  const open = useCallback((w: WishItem) => nav.navigate('PackageDetail', {id: w.id}), [nav]);
  const remove = useCallback(
    (w: WishItem) => {
      dispatch(toggleWish(w));
      setUndo(w);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setUndo(null), UNDO_MS);
    },
    [dispatch],
  );
  const restore = () => {
    if (undo) dispatch(toggleWish(undo));
    clearTimeout(timer.current);
    setUndo(null);
  };

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <GradientHeader
        title={titles.wishlist}
        subtitle={items.length ? `${plural(items.length, 'place')} you love` : 'Your favourite getaways, in one place'}
        badge={
          items.length ? (
            <View style={[styles.badge, {backgroundColor: withAlpha(theme.colors.onPrimary, 0.18), borderRadius: theme.radius.pill}]}>
              <Heart size={16} color="#FF8FA3" fill="#FF8FA3" />
              <Text style={[theme.type.label, {color: theme.colors.onPrimary}]}>{items.length}</Text>
            </View>
          ) : undefined
        }
      />

      <Animated.FlatList
        data={items}
        keyExtractor={i => i.key}
        numColumns={2}
        columnWrapperStyle={styles.cols}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({item, index}) => <WishTile item={item} index={index} onPress={open} onRemove={remove} />}
        ListEmptyComponent={
          <Animated.View entering={FadeIn.duration(500)} style={styles.empty}>
            <BeatingHeart />
            <Text style={[theme.type.heading, styles.center]}>Nothing saved yet</Text>
            <Text style={[theme.type.body, styles.center, {color: theme.colors.textSecondary}]}>Tap the heart on any package and it will wait for you here.</Text>
            <Button label="Discover trips" onPress={() => nav.navigate('Tabs', {screen: 'explore'})} icon={<Compass size={18} color={theme.colors.onPrimary} />} />
          </Animated.View>
        }
        ListFooterComponent={
          recent.length ? (
            <Animated.View entering={FadeInDown.delay(250)} style={styles.recent}>
              <Text style={[theme.type.heading, styles.recentTitle]}>Recently viewed</Text>
              <Animated.FlatList
                horizontal
                data={recent}
                keyExtractor={i => i.key}
                showsHorizontalScrollIndicator={false}
                renderItem={({item, index}) => <WishTile item={item} index={index} onPress={open} compact />}
              />
            </Animated.View>
          ) : undefined
        }
      />

      {undo ? (
        <Animated.View entering={FadeInDown.springify().damping(16)} exiting={FadeOutDown} style={[styles.toast, {backgroundColor: theme.colors.textPrimary, borderRadius: theme.radius.lg}]}>
          <Text style={[theme.type.body, {color: theme.colors.background, flex: 1}]} numberOfLines={1}>
            Removed {undo.title}
          </Text>
          <PressableScale onPress={restore} accessibilityRole="button" accessibilityLabel="Undo remove" hitSlop={8}>
            <Text style={[theme.type.label, {color: theme.colors.accent}]}>UNDO</Text>
          </PressableScale>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  badge: {flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8},
  list: {paddingHorizontal: 16, paddingTop: 18, paddingBottom: 96, flexGrow: 1},
  cols: {justifyContent: 'space-between'},
  empty: {alignItems: 'center', gap: 12, paddingHorizontal: 24, paddingTop: 48},
  emptyCircle: {width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 8},
  center: {textAlign: 'center'},
  recent: {marginTop: 10},
  recentTitle: {marginBottom: 12},
  toast: {position: 'absolute', left: 16, right: 16, bottom: 20, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14},
});
