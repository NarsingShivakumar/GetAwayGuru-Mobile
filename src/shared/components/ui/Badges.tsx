import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {BadgeCheck, Star} from 'lucide-react-native';
import {useTheme} from '../../../theme/useTheme';

/** Renders nothing when the backend has no rating — never a fake "0.0". */
export function RatingBadge({rating, count, onImage}: {rating?: number | null; count?: number | null; onImage?: boolean}) {
  const theme = useTheme();
  if (typeof rating !== 'number') return null;
  return (
    <View
      accessible
      accessibilityLabel={`Rated ${rating} out of 5${count ? ` from ${count} reviews` : ''}`}
      style={[styles.pill, {backgroundColor: onImage ? 'rgba(0,0,0,0.55)' : theme.colors.successSoft, borderRadius: theme.radius.pill}]}>
      <Star size={12} color={onImage ? '#FFD166' : theme.colors.success} fill={onImage ? '#FFD166' : theme.colors.success} />
      <Text style={[theme.type.caption, {color: onImage ? '#FFFFFF' : theme.colors.success, fontWeight: '800'}]}>
        {rating.toFixed(1)}
        {count ? <Text style={{fontWeight: '500'}}> ({count})</Text> : null}
      </Text>
    </View>
  );
}

export function VerifiedBadge() {
  const theme = useTheme();
  return (
    <View style={[styles.pill, {backgroundColor: theme.colors.primarySoft, borderRadius: theme.radius.pill}]}>
      <BadgeCheck size={12} color={theme.colors.primary} />
      <Text style={[theme.type.caption, {color: theme.colors.primary, fontWeight: '800'}]}>Verified</Text>
    </View>
  );
}

export function AvailabilityPill({available, left}: {available: boolean; left?: number | null}) {
  const theme = useTheme();
  const low = available && typeof left === 'number' && left > 0 && left <= 3;
  const color = !available ? theme.colors.error : low ? theme.colors.accent : theme.colors.success;
  const bg = !available ? theme.colors.errorSoft : low ? theme.colors.accentSoft : theme.colors.successSoft;
  const label = !available ? 'Sold out' : low ? `Only ${left} left` : 'Available';
  return (
    <View style={[styles.pill, {backgroundColor: bg, borderRadius: theme.radius.pill}]} accessibilityLabel={label}>
      <View style={[styles.dot, {backgroundColor: color}]} />
      <Text style={[theme.type.caption, {color: low ? theme.colors.textPrimary : color, fontWeight: '700'}]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start'},
  dot: {width: 6, height: 6, borderRadius: 3},
});
