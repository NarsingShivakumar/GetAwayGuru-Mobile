import React from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {CalendarDays, MapPin, ReceiptText, Tag, Users} from 'lucide-react-native';
import {useBookingsQuery, useCancelBookingMutation, useDemoPaymentMutation} from '../../booking';
import {errorMessage} from '../../../api/apiError';
import {Button} from '../../../shared/components/ui/Button';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {ScreenHeader} from '../../../shared/components/layout/ScreenHeader';
import {ErrorState, LoadingState} from '../../../shared/components/feedback/StateViews';
import type {RootScreenProps} from '../../../navigation/navigation.types';
import {useTheme} from '../../../theme/useTheme';
import {formatDay} from '../../../shared/utils/dates';
import {formatINR, plural} from '../../../shared/utils/format';
import {imageFor, statusStyle} from '../utils/tripStatus';

/** Reads the booking from the cached trips list (GET /GetAwayGuru/bookings); refetches if missing. */
export function TripDetailScreen({route}: RootScreenProps<'TripDetail'>) {
  const theme = useTheme();
  const {booking: b, isLoading, error, refetch} = useBookingsQuery(undefined, {
    selectFromResult: r => ({...r, booking: r.data?.content.find(x => x.id === route.params.id)}),
  });
  const [cancel, cancelState] = useCancelBookingMutation();
  const [pay, payState] = useDemoPaymentMutation();

  if (isLoading) return <LoadingState label="Loading trip" />;
  if (!b) {
    return (
      <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
        <ScreenHeader title="Trip" back />
        <ErrorState message={errorMessage(error, 'This booking was not found')} onRetry={refetch} />
      </View>
    );
  }
  const st = statusStyle(b, theme);

  const askCancel = () =>
    Alert.alert('Cancel this booking?', 'Confirmed trips can be cancelled until the day before travel.', [
      {text: 'Keep booking', style: 'cancel'},
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: () =>
          cancel(b.id)
            .unwrap()
            .catch(e => Alert.alert('Could not cancel', errorMessage(e))),
      },
    ]);

  const completePayment = () =>
    pay(b.id)
      .unwrap()
      .then(r => {
        if (r.status !== 'CONFIRMED') Alert.alert('Payment failed', 'The server reported the payment as failed. Please book again.');
      })
      .catch(e => Alert.alert('Payment failed', errorMessage(e)));

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <ScreenHeader title="Trip details" subtitle={`Booking #${b.id}${b.orderId ? ` · ${b.orderId}` : ''}`} back />
      <ScrollView contentContainerStyle={styles.body}>
        <RemoteImage uri={imageFor(b)} style={[styles.hero, {borderRadius: theme.radius.lg}]} />
        <View style={[styles.pill, {backgroundColor: st.bg, borderRadius: theme.radius.pill}]}>
          <Text style={[theme.type.label, {color: st.fg}]}>{st.label}</Text>
        </View>
        <Text style={theme.type.title}>{b.packageName}</Text>
        <Row icon={<MapPin size={16} color={theme.colors.textSecondary} />} text={b.location} />
        <Row icon={<CalendarDays size={16} color={theme.colors.textSecondary} />} text={formatDay(b.travelDate)} />
        <Row icon={<Users size={16} color={theme.colors.textSecondary} />} text={plural(b.travellers, 'traveller')} />
        <Row icon={<ReceiptText size={16} color={theme.colors.textSecondary} />} text={`${formatINR(b.totalAmount)} · ${b.paymentMode === 'DEMO' ? 'simulated payment' : 'Razorpay test'}`} />
        {b.discountAmount ? (
          <Row
            icon={<Tag size={16} color={theme.colors.success} />}
            text={`Saved ${formatINR(b.discountAmount)}${b.couponCode ? ` with ${b.couponCode}` : ''}${b.originalAmount ? ` (was ${formatINR(b.originalAmount)})` : ''}`}
          />
        ) : null}
        {b.status === 'PENDING_PAYMENT' && b.paymentMode === 'DEMO' ? (
          <Button label="Complete payment (simulated)" loading={payState.isLoading} onPress={completePayment} style={styles.action} />
        ) : null}
        {b.cancellable ? <Button label="Cancel booking" variant="danger" loading={cancelState.isLoading} onPress={askCancel} style={styles.action} /> : null}
      </ScrollView>
    </View>
  );
}

function Row({icon, text}: {icon: React.ReactNode; text: string}) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {icon}
      <Text style={[theme.type.body, styles.flex]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  body: {padding: 16, gap: 10, paddingBottom: 40},
  hero: {height: 200},
  pill: {alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, marginTop: 4},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8},
  action: {marginTop: 12},
});
