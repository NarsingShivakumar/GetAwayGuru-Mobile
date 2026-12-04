import React, {memo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {CalendarDays} from 'lucide-react-native';
import type {Booking} from '../../booking';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {useTheme} from '../../../theme/useTheme';
import {formatDay} from '../../../shared/utils/dates';
import {formatINR, plural} from '../../../shared/utils/format';
import {imageFor, statusStyle} from '../utils/tripStatus';

type Props = {booking: Booking; onPress: (id: Booking['id']) => void};

export const BookingCard = memo(function BookingCardView({booking, onPress}: Props) {
  const theme = useTheme();
  const st = statusStyle(booking, theme);
  return (
    <PressableScale
      onPress={() => onPress(booking.id)}
      accessibilityRole="button"
      accessibilityLabel={`${booking.packageName}, ${st.label}, ${formatDay(booking.travelDate)}`}
      style={[styles.card, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
      <RemoteImage uri={imageFor(booking)} style={[styles.img, {borderRadius: theme.radius.md}]} />
      <View style={styles.flex}>
        <View style={[styles.pill, {backgroundColor: st.bg, borderRadius: theme.radius.pill}]}>
          <Text style={[theme.type.caption, {color: st.fg, fontWeight: '800'}]}>{st.label}</Text>
        </View>
        <Text style={theme.type.bodyStrong} numberOfLines={2}>
          {booking.packageName}
        </Text>
        <View style={styles.row}>
          <CalendarDays size={13} color={theme.colors.textSecondary} />
          <Text style={theme.type.caption}>
            {formatDay(booking.travelDate)} · {plural(booking.travellers, 'traveller')}
          </Text>
        </View>
        <Text style={theme.type.caption}>
          #{booking.id} · {formatINR(booking.totalAmount)}
          {booking.couponCode ? ` · ${booking.couponCode}` : ''}
        </Text>
      </View>
    </PressableScale>
  );
});

const styles = StyleSheet.create({
  card: {flexDirection: 'row', gap: 12, padding: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12},
  img: {width: 92, height: 104},
  flex: {flex: 1, gap: 4},
  pill: {alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3},
  row: {flexDirection: 'row', alignItems: 'center', gap: 4},
});
