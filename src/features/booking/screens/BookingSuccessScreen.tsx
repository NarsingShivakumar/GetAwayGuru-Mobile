import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import Animated, {FadeInUp} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {CalendarDays, Users} from 'lucide-react-native';
import {AppLottie} from '../../../shared/components/media/AppLottie';
import {CELEBRATION_MOTIFS, festivePalette} from '../../../shared/utils/festiveMeta';
import {FestiveOverlay} from '../../../shared/components/festive/FestiveOverlay';
import {useAppSelector} from '../../../store/hooks';
import {Button} from '../../../shared/components/ui/Button';
import type {RootScreenProps} from '../../../navigation/navigation.types';
import {useTheme} from '../../../theme/useTheme';
import {formatDay} from '../../../shared/utils/dates';
import {formatINR, plural} from '../../../shared/utils/format';

/** Shown only after the server confirmed the booking — the animation never decides success. */
export function BookingSuccessScreen({route, navigation}: RootScreenProps<'BookingSuccess'>) {
  const {booking} = route.params;
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [animDone, setAnimDone] = useState(false);
  const {width, height} = useWindowDimensions();
  const motif = useAppSelector(s => s.config.config.motif);
  // During a festive campaign the success screen celebrates with that festival's effect for a few seconds.
  const festive = CELEBRATION_MOTIFS.includes(motif) ? motif : 'confetti';
  const [celebrating, setCelebrating] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setCelebrating(false), 6000);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16}]}>
      {celebrating ? <FestiveOverlay motif={festive} width={width} height={height} intensity="celebration" palette={festivePalette(festive, theme.colors)} /> : null}
      <View style={styles.center}>
        <AppLottie fileName="success" size={170} onFinish={() => setAnimDone(true)} decorative={false} accessibilityLabel="Booking confirmed" />
        <Animated.Text entering={FadeInUp.delay(300)} style={[theme.type.display, styles.text]} accessibilityRole="header">
          You’re going!
        </Animated.Text>
        <Animated.Text entering={FadeInUp.delay(420)} style={[theme.type.body, styles.text, {color: theme.colors.textSecondary}]}>
          Booking confirmed. A copy is in My Trips.
        </Animated.Text>
      </View>

      <Animated.View
        entering={FadeInUp.delay(550).springify()}
        style={[styles.ticket, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
        <Text style={theme.type.caption}>Booking reference</Text>
        <Text style={[theme.type.title, {color: theme.colors.primary, letterSpacing: 1}]} selectable accessibilityLabel={`Booking number ${booking.id}`}>
          #{booking.id}
        </Text>
        {booking.paymentId ? <Text style={theme.type.caption} selectable>Payment {booking.paymentId}</Text> : null}
        <View style={[styles.divider, {borderColor: theme.colors.border}]} />
        <Text style={theme.type.heading}>{booking.packageName}</Text>
        <Text style={theme.type.caption}>{booking.location}</Text>
        <View style={styles.row}>
          <CalendarDays size={16} color={theme.colors.textSecondary} />
          <Text style={theme.type.body}>{formatDay(booking.travelDate)}</Text>
        </View>
        <View style={styles.row}>
          <Users size={16} color={theme.colors.textSecondary} />
          <Text style={theme.type.body}>{plural(booking.travellers, 'traveller')}</Text>
        </View>
        {booking.discountAmount ? (
          <Text style={[theme.type.caption, {color: theme.colors.success}]}>
            You saved {formatINR(booking.discountAmount)}
            {booking.couponCode ? ` with ${booking.couponCode}` : ''}
          </Text>
        ) : null}
        <View style={[styles.row, styles.total]}>
          <Text style={[theme.type.heading, styles.flex]}>Paid (simulated)</Text>
          <Text style={theme.type.title}>{formatINR(booking.totalAmount)}</Text>
        </View>
      </Animated.View>

      <View style={[styles.actions, {opacity: animDone ? 1 : 0.9}]}>
        <Button label="View my trips" onPress={() => navigation.reset({index: 0, routes: [{name: 'Tabs', params: {screen: 'trips'}}]})} />
        <Button label="Back to home" variant="ghost" onPress={() => navigation.reset({index: 0, routes: [{name: 'Tabs', params: {screen: 'home'}}]})} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  center: {alignItems: 'center', paddingHorizontal: 24, gap: 6},
  text: {textAlign: 'center'},
  ticket: {margin: 16, padding: 18, gap: 6, borderWidth: StyleSheet.hairlineWidth},
  divider: {borderTopWidth: 1, borderStyle: 'dashed', marginVertical: 10},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4},
  total: {marginTop: 12},
  actions: {marginTop: 'auto', paddingHorizontal: 16, gap: 10},
});
