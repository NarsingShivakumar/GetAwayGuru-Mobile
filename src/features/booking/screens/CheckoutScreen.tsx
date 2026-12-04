import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Animated, {FadeIn, FadeInDown} from 'react-native-reanimated';
import {CircleCheck, Lock, TicketPercent, X} from 'lucide-react-native';
import {useCreateBookingMutation, useDemoPaymentMutation, usePreviewPriceMutation} from '../api/bookingApi';
import {useOffersQuery} from '../../offers';
import {usePackageByIdQuery} from '../../catalog/api/catalogApi';
import {errorMessage, toApiError, type ApiError} from '../../../api/apiError';
import type {BookingInput, PriceBreakdown} from '../types/booking.types';
import {useAppSelector} from '../../../store/hooks';
import {AppLottie} from '../../../shared/components/media/AppLottie';
import {Button} from '../../../shared/components/ui/Button';
import {Chip} from '../../../shared/components/ui/Chip';
import {DateStrip} from '../components/DateStrip';
import {OCCASION_META} from '../../offers';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {ScreenHeader} from '../../../shared/components/layout/ScreenHeader';
import {Skeleton} from '../../../shared/components/ui/Skeleton';
import {EmptyState} from '../../../shared/components/feedback/StateViews';
import {Stepper} from '../components/Stepper';
import type {RootScreenProps} from '../../../navigation/navigation.types';
import {useFlags, useTheme} from '../../../theme/useTheme';
import {formatDay} from '../../../shared/utils/dates';
import {formatINR, plural} from '../../../shared/utils/format';
import {useDebouncedValue} from '../../../shared/hooks/useDebounce';
import {uuid} from '../../../shared/utils/uuid';
import {durationLabel} from '../../catalog/utils/listing';

type Selection = Pick<BookingInput, 'travellers'> & {travelDate?: BookingInput['travelDate']};

/**
 * Server-authoritative checkout:
 * 1. POST /api/v1/offers/preview → price breakdown (automatic sale + coupon)
 * 2. POST /GetAwayGuru/bookings (requestId = idempotency key) → booking PENDING_PAYMENT
 * 3. POST /GetAwayGuru/bookings/{id}/demo-payment → CONFIRMED or PAYMENT_FAILED (simulated payment)
 * Any failure (409 sold out, 503, payment failed) is exactly what the backend returns.
 */
export function CheckoutScreen({route, navigation}: RootScreenProps<'Checkout'>) {
  const {packageId} = route.params;
  const theme = useTheme();
  const flags = useFlags();
  const insets = useSafeAreaInsets();
  const signedIn = useAppSelector(s => s.auth.status === 'signedIn');
  const pkg = usePackageByIdQuery(packageId);

  const [sel, setSel] = useState<Selection>({travellers: 2});
  const [couponCode, setCouponCode] = useState<BookingInput['couponCode']>();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string>();
  const [failure, setFailure] = useState<ApiError | {status: 'PAYMENT_FAILED'; detail: string} | null>(null);
  const offers = useOffersQuery(undefined, {skip: !flags.offers});
  const couponOffers = (offers.data ?? []).filter(o => o.code && !o.automatic);

  const [preview, previewState] = usePreviewPriceMutation();
  const [createBooking, createState] = useCreateBookingMutation();
  const [pay, payState] = useDemoPaymentMutation();
  const busy = createState.isLoading || payState.isLoading;

  // Price preview (debounced) whenever travellers/coupon change.
  const previewKey = useDebouncedValue(JSON.stringify({packageId, travellers: sel.travellers, couponCode: flags.offers ? couponCode : undefined}), 300);
  const refreshPrice = useCallback(() => preview(JSON.parse(previewKey)), [preview, previewKey]);
  useEffect(() => {
    if (signedIn) refreshPrice();
  }, [refreshPrice, signedIn]);
  const price: PriceBreakdown | undefined = previewState.isError ? undefined : previewState.data;

  // Invalid/expired/fully-used coupon → explain why and fall back to the price without it.
  useEffect(() => {
    const e = toApiError(previewState.error);
    if (couponCode && e?.code === 'INVALID_COUPON') {
      setCouponError(e.detail);
      setCouponCode(undefined);
    }
  }, [previewState.error]); // eslint-disable-line react-hooks/exhaustive-deps

  // One requestId per set of booking details: a retry after a timeout returns the same booking.
  const details = useMemo(() => JSON.stringify({packageId, travelDate: sel.travelDate, travellers: sel.travellers, couponCode}), [packageId, sel, couponCode]);
  const requestId = useRef<{details: string; id: string} | null>(null);
  if (requestId.current?.details !== details) requestId.current = {details, id: uuid()};

  const applyCoupon = (code: string) => {
    const c = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{3,32}$/.test(c)) {
      setCouponError('Enter a valid code (letters and digits)');
      return;
    }
    setCouponError(undefined);
    setCouponInput(c);
    setCouponCode(c);
  };
  const removeCoupon = () => {
    setCouponCode(undefined);
    setCouponInput('');
    setCouponError(undefined);
  };

  const confirm = async () => {
    if (!sel.travelDate || !requestId.current) return;
    setFailure(null);
    try {
      const checkout = await createBooking({packageId, travelDate: sel.travelDate, travellers: sel.travellers, requestId: requestId.current.id, couponCode}).unwrap();
      if (checkout.keyId) {
        setFailure({status: 501, detail: 'The server is in Razorpay test mode, which this app does not support yet. Use PAYMENT_MODE=demo.'});
        return;
      }
      const booking = checkout.booking.status === 'CONFIRMED' ? checkout.booking : await pay(checkout.booking.id).unwrap();
      if (booking.status === 'CONFIRMED') {
        navigation.replace('BookingSuccess', {booking});
        return;
      }
      // Backend returned PAYMENT_FAILED (e.g. SIMULATE_BOOKING=payment-failed). A retry needs a new booking.
      requestId.current = {details, id: uuid()};
      setFailure({status: 'PAYMENT_FAILED', detail: `Payment for booking #${booking.id} failed. You have not been charged.`});
    } catch (err) {
      const e = toApiError(err);
      if (!e) return;
      if (e.status === 401) {
        navigation.navigate('Login');
        return;
      }
      if (e.code === 'INVALID_COUPON') {
        setCouponError(e.detail);
        setCouponCode(undefined);
        return;
      }
      setFailure(e);
      refreshPrice(); // reconcile with the server after a conflict
    }
  };

  if (!signedIn) {
    return (
      <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
        <ScreenHeader title="Checkout" back />
        <EmptyState
          icon={<Lock size={28} color={theme.colors.primary} />}
          title="Sign in to book"
          message="You can browse as a guest, but bookings need an account so we can send your confirmation."
          actionLabel="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      </View>
    );
  }
  if (!flags.booking) {
    return (
      <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
        <ScreenHeader title="Checkout" back />
        <EmptyState title="Booking is paused" message="New bookings are temporarily switched off. Your existing trips are not affected." />
      </View>
    );
  }

  const priceError = previewState.isError && toApiError(previewState.error)?.code !== 'INVALID_COUPON' ? errorMessage(previewState.error) : null;
  const couponSaving = price?.couponDiscount ?? 0;
  const failureTitle = !failure ? '' : failure.status === 409 ? 'Just missed it' : failure.status === 'PAYMENT_FAILED' ? 'Payment failed' : 'Booking failed';

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <ScreenHeader title="Checkout" subtitle="Review & confirm" back />
      <ScrollView contentContainerStyle={[styles.body, {paddingBottom: 140 + insets.bottom}]} keyboardShouldPersistTaps="handled">
        {pkg.data ? (
          <View style={[styles.product, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
            <RemoteImage uri={pkg.data.imageUrl} style={[styles.thumb, {borderRadius: theme.radius.md}]} />
            <View style={styles.flex}>
              <Text style={theme.type.heading} numberOfLines={2}>
                {pkg.data.name}
              </Text>
              <Text style={theme.type.caption} numberOfLines={1}>
                {[durationLabel(pkg.data.description), pkg.data.location].filter(Boolean).join(' · ')}
              </Text>
            </View>
          </View>
        ) : (
          <Skeleton width="100%" height={88} radius={theme.radius.lg} />
        )}

        <Text style={[theme.type.heading, styles.groupTitle]}>Travel date</Text>
        <View style={styles.bleed}>
          <DateStrip value={sel.travelDate} onChange={d => setSel(s => ({...s, travelDate: d}))} />
        </View>

        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
          <Stepper label="Travellers" hint="Adults and children above 5" value={sel.travellers} min={1} max={10} onChange={v => setSel(s => ({...s, travellers: v}))} />
        </View>

        {flags.offers ? (
          <View style={[styles.card, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
            <View style={styles.couponHead}>
              <TicketPercent size={20} color={theme.colors.accent} />
              <Text style={theme.type.heading}>Offers & coupons</Text>
            </View>
            {couponCode ? (
              <Animated.View entering={FadeIn} style={[styles.applied, {backgroundColor: theme.colors.successSoft, borderRadius: theme.radius.md}]}>
                <CircleCheck size={20} color={theme.colors.success} />
                <View style={styles.flex}>
                  <Text style={[theme.type.bodyStrong, {color: theme.colors.success}]}>{couponCode} applied</Text>
                  <Text style={theme.type.caption}>{couponSaving > 0 ? `You save ${formatINR(couponSaving)}` : 'Checking with the server…'}</Text>
                </View>
                <PressableScale onPress={removeCoupon} hitSlop={8} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel={`Remove coupon ${couponCode}`}>
                  <X size={18} color={theme.colors.textSecondary} />
                </PressableScale>
              </Animated.View>
            ) : (
              <View style={styles.couponRow}>
                <TextInput
                  value={couponInput}
                  onChangeText={t => {
                    setCouponInput(t.toUpperCase());
                    setCouponError(undefined);
                  }}
                  placeholder="Enter coupon code"
                  placeholderTextColor={theme.colors.textSecondary}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={32}
                  onSubmitEditing={() => applyCoupon(couponInput)}
                  accessibilityLabel="Coupon code"
                  style={[theme.type.body, styles.couponInput, {borderColor: couponError ? theme.colors.error : theme.colors.border, borderRadius: theme.radius.md, color: theme.colors.textPrimary}]}
                />
                <Button label="Apply" variant="secondary" onPress={() => applyCoupon(couponInput)} disabled={!couponInput.trim()} />
              </View>
            )}
            {couponError ? (
              <Text style={[theme.type.caption, styles.mt, {color: theme.colors.error}]} accessibilityLiveRegion="polite">
                {couponError}
              </Text>
            ) : null}
            {couponOffers.length && !couponCode ? (
              <View style={styles.offerChips}>
                {couponOffers.map(o => (
                  <Chip key={o.code!} label={`${OCCASION_META[o.occasion].emoji} ${o.code} · ${o.label}`} onPress={() => applyCoupon(o.code!)} />
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        {failure ? (
          <Animated.View entering={FadeInDown} style={[styles.conflict, {backgroundColor: theme.colors.errorSoft, borderRadius: theme.radius.lg}]} accessibilityLiveRegion="assertive">
            <AppLottie fileName="error" size={64} />
            <View style={styles.flex}>
              <Text style={[theme.type.bodyStrong, {color: theme.colors.error}]}>{failureTitle}</Text>
              <Text style={theme.type.body}>{failure.detail}</Text>
            </View>
          </Animated.View>
        ) : null}

        <Text style={[theme.type.heading, styles.groupTitle]}>Price details</Text>
        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
          {previewState.isLoading && !price ? (
            <View style={styles.gap}>
              <Skeleton width="80%" height={14} />
              <Skeleton width="60%" height={14} />
              <Skeleton width="40%" height={20} />
            </View>
          ) : priceError ? (
            <View style={styles.gap}>
              <Text style={[theme.type.body, {color: theme.colors.error}]}>{priceError}</Text>
              <Button label="Refresh price" variant="secondary" onPress={refreshPrice} />
            </View>
          ) : price ? (
            <Animated.View entering={FadeIn} style={styles.gap}>
              <Text style={theme.type.caption}>
                {sel.travelDate ? formatDay(sel.travelDate) : 'Pick a travel date'} · {plural(price.travellers, 'traveller')}
              </Text>
              {price.lines.map(l => (
                <View key={l.label} style={styles.line}>
                  <Text style={[theme.type.body, styles.flex]}>{l.label}</Text>
                  <Text style={[theme.type.bodyStrong, l.amount < 0 && {color: theme.colors.success}]}>{formatINR(l.amount)}</Text>
                </View>
              ))}
              <View style={[styles.divider, {backgroundColor: theme.colors.border}]} />
              <View style={styles.line}>
                <Text style={[theme.type.heading, styles.flex]}>Total</Text>
                <Text style={theme.type.title}>{formatINR(price.total)}</Text>
              </View>
              {price.automaticDiscount + price.couponDiscount > 0 ? (
                <Text style={[theme.type.caption, {color: theme.colors.success}]}>You save {formatINR(price.automaticDiscount + price.couponDiscount)} on this trip</Text>
              ) : null}
            </Animated.View>
          ) : null}
        </View>

        <View style={[styles.simulated, {backgroundColor: theme.colors.accentSoft, borderRadius: theme.radius.md}]}>
          <Text style={theme.type.caption}>
            <Text style={{fontWeight: '800'}}>Simulated payment.</Text> No money is charged — the backend confirms the booking in demo payment mode.
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, {paddingBottom: insets.bottom + 12, backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border}]}>
        <View style={styles.flex}>
          <Text style={theme.type.caption}>Total payable</Text>
          <Text style={theme.type.title}>{price ? formatINR(price.total) : '—'}</Text>
        </View>
        <Button
          label={sel.travelDate ? 'Confirm & pay' : 'Pick a date'}
          onPress={confirm}
          loading={busy}
          disabled={!price || !sel.travelDate || previewState.isLoading}
          accessibilityHint="Simulated payment. Confirms the booking."
          style={styles.cta}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  body: {padding: 16, gap: 12},
  product: {flexDirection: 'row', gap: 12, padding: 12, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth},
  thumb: {width: 72, height: 72},
  groupTitle: {marginTop: 8},
  bleed: {marginHorizontal: -16},
  card: {padding: 16, borderWidth: StyleSheet.hairlineWidth, gap: 4},
  couponHead: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8},
  couponRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  couponInput: {flex: 1, minHeight: 50, borderWidth: 1.5, paddingHorizontal: 14, letterSpacing: 1},
  applied: {flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12},
  iconBtn: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  offerChips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10},
  mt: {marginTop: 6},
  conflict: {flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12},
  gap: {gap: 8},
  line: {flexDirection: 'row', alignItems: 'center', gap: 8},
  divider: {height: StyleSheet.hairlineWidth, marginVertical: 4},
  simulated: {padding: 12},
  footer: {position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth},
  cta: {minWidth: 170},
});
