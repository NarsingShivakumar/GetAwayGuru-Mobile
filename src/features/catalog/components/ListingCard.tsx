import React, {memo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {MapPin} from 'lucide-react-native';
import {CATEGORY_LABEL, packageToListing, type Listing} from '../utils/listing';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {Tag} from 'lucide-react-native';
import {PriceTag} from '../../../shared/components/ui/Price';
import {WishButton} from '../../wishlist';
import {useTheme} from '../../../theme/useTheme';

export {packageToListing, type Listing};

type Props = {item: Listing; onPress: (item: Listing) => void; width?: number; compact?: boolean};

/** OYO-style image-led card: photo, name, location, rating, availability and clear price. */
export const ListingCard = memo(function ListingCardView({item, onPress, width, compact}: Props) {
  const theme = useTheme();
  const imageHeight = compact ? 150 : 190;
  return (
    <PressableScale
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${item.location}`}
      style={[
        styles.card,
        {
          width,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.lg,
          borderColor: theme.colors.border,
          shadowOpacity: theme.isDark ? 0 : 0.08,
          elevation: theme.elevation,
        },
      ]}>
      <View>
        <RemoteImage uri={item.imageUrl} style={{height: imageHeight, borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg}} accessibilityLabel={item.title} />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.45)']} style={[StyleSheet.absoluteFill, {borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg}]} pointerEvents="none" />
        <View style={styles.topRow}>
          {item.saleLabel ? (
            <View style={[styles.sale, {backgroundColor: theme.colors.accent, borderRadius: theme.radius.pill}]}>
              <Tag size={12} color={theme.colors.onAccent} />
              <Text style={[theme.type.caption, {color: theme.colors.onAccent, fontWeight: '800'}]} numberOfLines={1}>
                {item.saleLabel}
              </Text>
            </View>
          ) : (
            <View />
          )}
          <WishButton item={item} />
        </View>
      </View>
      <View style={[styles.catPill, {top: imageHeight - 36, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: theme.radius.pill}]} pointerEvents="none">
        <Text style={[theme.type.caption, {color: '#FFFFFF', fontWeight: '700'}]}>{CATEGORY_LABEL[item.category]}</Text>
      </View>
      <View style={[styles.body, {padding: compact ? 12 : 14}]}>
        <Text style={theme.type.heading} numberOfLines={1}>
          {item.title}
        </Text>
        <View style={styles.loc}>
          <MapPin size={13} color={theme.colors.textSecondary} />
          <Text style={theme.type.caption} numberOfLines={1}>
            {item.location}
          </Text>
        </View>
        {!compact && item.meta ? (
          <Text style={[theme.type.caption, styles.meta]} numberOfLines={1}>
            {item.meta}
          </Text>
        ) : null}
        <View style={styles.footer}>
          <View style={styles.flex}>
            <PriceTag price={item.price} originalPrice={item.originalPrice} suffix={item.priceSuffix} size={compact ? 'sm' : 'md'} />
          </View>
        </View>
      </View>
    </PressableScale>
  );
});

const styles = StyleSheet.create({
  card: {borderWidth: StyleSheet.hairlineWidth, shadowColor: '#000', shadowRadius: 12, shadowOffset: {width: 0, height: 6}},
  topRow: {position: 'absolute', top: 10, left: 10, right: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'},
  sale: {flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, maxWidth: '75%'},
  catPill: {position: 'absolute', left: 10, paddingHorizontal: 10, paddingVertical: 4},
  body: {gap: 4},
  loc: {flexDirection: 'row', alignItems: 'center', gap: 4},
  meta: {marginTop: 2},
  footer: {flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 4},
  flex: {flex: 1},
});
