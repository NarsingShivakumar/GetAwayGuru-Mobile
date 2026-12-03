import React from 'react';
import {StyleSheet} from 'react-native';
import {Heart} from 'lucide-react-native';
import {PressableScale} from './PressableScale';
import {useAppDispatch, useAppSelector} from '../app/store';
import {toggleWish, wishKey} from '../features/wishlist/wishlistSlice';
import {useFlags} from '../theme/useTheme';
import type {Listing} from '../features/catalog/listing';

export function WishButton({item}: {item: Listing}) {
  const flags = useFlags();
  const dispatch = useAppDispatch();
  const key = wishKey(item.type, item.id);
  const saved = useAppSelector(s => s.wishlist.items.some(x => x.key === key));
  if (!flags.wishlist) return null;
  return (
    <PressableScale
      hitSlop={8}
      scaleTo={0.85}
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
      accessibilityState={{selected: saved}}
      onPress={() =>
        dispatch(toggleWish({key, type: item.type, id: item.id, title: item.title, location: item.location, imageUrl: item.imageUrl, price: item.price}))
      }
      style={styles.btn}>
      <Heart size={20} color="#FFFFFF" fill={saved ? '#FF4D6D' : 'transparent'} strokeWidth={2.2} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: {width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center'},
});
