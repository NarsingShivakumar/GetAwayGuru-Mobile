import React from 'react';
import {StyleSheet} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSequence, withSpring} from 'react-native-reanimated';
import {Heart} from 'lucide-react-native';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {toggleWish, wishKey} from '../slices/wishlistSlice';
import {useFlags} from '../../../theme/useTheme';
import type {Listing} from '../../catalog';

/** Heart that pops when an item is saved. */
export function WishButton({item}: {item: Pick<Listing, 'type' | 'id' | 'title' | 'location' | 'imageUrl' | 'price'>}) {
  const flags = useFlags();
  const dispatch = useAppDispatch();
  const key = wishKey(item.type, item.id);
  const saved = useAppSelector(s => s.wishlist.items.some(x => x.key === key));
  const pop = useSharedValue(1);
  const heart = useAnimatedStyle(() => ({transform: [{scale: pop.value}]}));
  if (!flags.wishlist) return null;
  const onPress = () => {
    if (!saved) pop.value = withSequence(withSpring(1.45, {damping: 5, stiffness: 420}), withSpring(1, {damping: 9, stiffness: 220}));
    dispatch(toggleWish({key, type: item.type, id: item.id, title: item.title, location: item.location, imageUrl: item.imageUrl, price: item.price}));
  };
  return (
    <PressableScale
      hitSlop={8}
      scaleTo={0.85}
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
      accessibilityState={{selected: saved}}
      onPress={onPress}
      style={styles.btn}>
      <Animated.View style={heart}>
        <Heart size={20} color={saved ? '#FF4D6D' : '#FFFFFF'} fill={saved ? '#FF4D6D' : 'transparent'} strokeWidth={2.2} />
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: {width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center'},
});
