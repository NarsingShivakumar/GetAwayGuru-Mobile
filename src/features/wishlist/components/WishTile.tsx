import React, {memo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {FadeInDown, FadeOut, LinearTransition, ZoomOut} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {Heart, MapPin} from 'lucide-react-native';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {useTheme} from '../../../theme/useTheme';
import {formatINR} from '../../../shared/utils/format';
import type {WishItem} from '../slices/wishlistSlice';

type Props = {item: WishItem; index: number; onPress: (item: WishItem) => void; onRemove?: (item: WishItem) => void; compact?: boolean};

/** Saved place: photo with the name and location on it, a price pill, and (in the grid) a heart that removes it. */
export const WishTile = memo(function WishTileView({item, index, onPress, onRemove, compact}: Props) {
  const theme = useTheme();
  const height = compact ? 130 : 190;
  return (
    <Animated.View
      entering={FadeInDown.delay((index % 8) * 70).springify().damping(16)}
      exiting={compact ? FadeOut : ZoomOut.duration(220)}
      layout={LinearTransition.springify().damping(18)}
      style={compact ? styles.compactWrap : styles.gridWrap}>
      <PressableScale
        onPress={() => onPress(item)}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, ${item.location}, from ${formatINR(item.price)}`}
        style={[styles.card, {borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, shadowOpacity: theme.isDark ? 0 : 0.12, elevation: theme.elevation}]}>
        <View style={[styles.imageBox, {height, borderRadius: theme.radius.lg}]}>
          <RemoteImage uri={item.imageUrl} style={styles.fill} accessibilityLabel={item.title} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.72)']} style={styles.shade} pointerEvents="none" />
          <View style={styles.caption}>
            <Text style={[theme.type.bodyStrong, styles.white]} numberOfLines={1}>
              {item.title}
            </Text>
            <View style={styles.loc}>
              <MapPin size={12} color="rgba(255,255,255,0.85)" />
              <Text style={[theme.type.caption, styles.softWhite]} numberOfLines={1}>
                {item.location}
              </Text>
            </View>
          </View>
          <View style={[styles.price, {backgroundColor: theme.colors.accent, borderRadius: theme.radius.pill}]}>
            <Text style={[theme.type.caption, {color: theme.colors.onAccent, fontWeight: '800'}]}>{formatINR(item.price)}</Text>
          </View>
          {onRemove ? (
            <PressableScale
              onPress={() => onRemove(item)}
              hitSlop={8}
              scaleTo={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${item.title} from saved`}
              style={styles.heart}>
              <Heart size={18} color="#FF4D6D" fill="#FF4D6D" />
            </PressableScale>
          ) : null}
        </View>
      </PressableScale>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  gridWrap: {width: '48.5%', marginBottom: 14},
  compactWrap: {width: 168, marginRight: 12},
  card: {shadowColor: '#000', shadowRadius: 12, shadowOffset: {width: 0, height: 6}},
  imageBox: {overflow: 'hidden'},
  fill: {position: 'absolute', top: 0, left: 0, right: 0, bottom: 0},
  shade: {position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%'},
  caption: {position: 'absolute', left: 10, right: 10, bottom: 10, gap: 2},
  loc: {flexDirection: 'row', alignItems: 'center', gap: 3},
  white: {color: '#FFFFFF'},
  softWhite: {color: 'rgba(255,255,255,0.85)'},
  price: {position: 'absolute', top: 10, left: 10, paddingHorizontal: 9, paddingVertical: 4},
  heart: {position: 'absolute', top: 8, right: 8, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center'},
});
