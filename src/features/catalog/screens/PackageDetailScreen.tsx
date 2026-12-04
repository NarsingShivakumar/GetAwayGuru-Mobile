import React, {useEffect, useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Clock, Globe2, MapPin, Tag, TicketPercent} from 'lucide-react-native';
import {useOffersQuery} from '../../offers';
import {usePackageByIdQuery} from '../api/catalogApi';
import {errorMessage} from '../../../api/apiError';
import type {Offer} from '../../offers';
import type {TravelPackage} from '../types/catalog.types';
import {useAppDispatch} from '../../../store/hooks';
import {Button} from '../../../shared/components/ui/Button';
import {OccasionBadge} from '../../offers';
import {PriceTag} from '../../../shared/components/ui/Price';
import {ScreenHeader} from '../../../shared/components/layout/ScreenHeader';
import {Skeleton} from '../../../shared/components/ui/Skeleton';
import {ErrorState} from '../../../shared/components/feedback/StateViews';
import type {RootScreenProps} from '../../../navigation/navigation.types';
import {useFlags, useTheme} from '../../../theme/useTheme';
import {CATEGORY_LABEL, listingKey, packageToListing, parseDuration} from '../utils/listing';
import {viewed} from '../../wishlist';
import {offerTerms} from '../../offers';
import {DetailLayout, DetailSection} from '../components/DetailLayout';
import {useBookAction} from '../../booking';

/** Coupons whose scope matches this package (server re-validates at checkout). */
const offersFor = (p: TravelPackage, offers: Offer[]) =>
  offers.filter(
    o =>
      o.code &&
      (o.scope === 'ALL' ||
        (o.scope === 'CATEGORY' && o.scopeValue === p.category) ||
        (o.scope === 'LOCATION' && o.scopeValue?.toLowerCase() === p.location.toLowerCase()) ||
        (o.scope === 'PACKAGE' && o.scopeValue === String(p.id))),
  );

export function PackageDetailScreen({route}: RootScreenProps<'PackageDetail'>) {
  const theme = useTheme();
  const flags = useFlags();
  const dispatch = useAppDispatch();
  const {data: pkg, isLoading, error, refetch} = usePackageByIdQuery(route.params.id);
  const offers = useOffersQuery(undefined, {skip: !flags.offers});
  const listing = useMemo(() => (pkg ? packageToListing(pkg) : null), [pkg]);
  const {book, bookingEnabled, signedIn} = useBookAction();

  useEffect(() => {
    if (listing) dispatch(viewed({...listing, key: listingKey(listing)}));
  }, [listing, dispatch]);

  if (isLoading) return <DetailSkeleton />;
  if (!pkg || !listing) {
    return (
      <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
        <ScreenHeader title="Package" back />
        <ErrorState message={errorMessage(error, 'This package is unavailable')} onRetry={refetch} />
      </View>
    );
  }

  const {days, nights} = parseDuration(pkg.description);
  const coupons = offersFor(pkg, offers.data ?? []);
  const cta = !bookingEnabled ? 'Booking paused' : signedIn ? 'Select dates' : 'Sign in to book';

  return (
    <DetailLayout
      listing={listing}
      gallery={[pkg.imageUrl]}
      footer={
        <>
          <View style={styles.flex}>
            <PriceTag price={listing.price} originalPrice={listing.originalPrice} suffix="/ person" size="md" />
            <Text style={theme.type.caption}>Final price confirmed by the server at checkout</Text>
          </View>
          <Button label={cta} disabled={!bookingEnabled} onPress={() => book({packageId: pkg.id})} style={styles.cta} />
        </>
      }>
      <View style={styles.badges}>
        <View style={[styles.pill, {backgroundColor: theme.colors.primarySoft, borderRadius: theme.radius.pill}]}>
          <Text style={[theme.type.caption, {color: theme.colors.primary, fontWeight: '800'}]}>{CATEGORY_LABEL[pkg.category]}</Text>
        </View>
        {listing.saleLabel ? (
          <View style={[styles.pill, {backgroundColor: theme.colors.accentSoft, borderRadius: theme.radius.pill}]}>
            <Tag size={12} color={theme.colors.textPrimary} />
            <Text style={[theme.type.caption, {fontWeight: '800'}]}>{listing.saleLabel}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[theme.type.title, styles.title]} accessibilityRole="header">
        {pkg.name}
      </Text>
      <View style={styles.row}>
        <MapPin size={15} color={theme.colors.textSecondary} />
        <Text style={theme.type.caption}>{pkg.location}</Text>
      </View>

      <View style={styles.factRow}>
        {days || nights ? (
          <Fact icon={<Clock size={18} color={theme.colors.primary} />} label={[days && `${days} days`, nights && `${nights} nights`].filter(Boolean).join(' · ')} />
        ) : null}
        <Fact icon={<Globe2 size={18} color={theme.colors.primary} />} label={pkg.region === 'INTERNATIONAL' ? 'International' : 'Within India'} />
      </View>

      <DetailSection title="About this trip">
        <Text style={theme.type.body}>{pkg.description}</Text>
      </DetailSection>

      {coupons.length ? (
        <DetailSection title="Offers you can use">
          <View style={styles.offers}>
            {coupons.map(o => (
              <View key={o.code!} style={[styles.offer, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.md}]}>
                <TicketPercent size={20} color={theme.colors.accent} />
                <View style={styles.flex}>
                  <OccasionBadge occasion={o.occasion} />
                  <Text style={theme.type.bodyStrong}>
                    {o.label} · {o.code}
                  </Text>
                  <Text style={theme.type.caption}>{[o.name, offerTerms(o)].filter(Boolean).join(' · ')}</Text>
                </View>
              </View>
            ))}
          </View>
        </DetailSection>
      ) : null}
    </DetailLayout>
  );
}

function Fact({icon, label}: {icon: React.ReactNode; label: string}) {
  const theme = useTheme();
  return (
    <View style={[styles.fact, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.md}]}>
      {icon}
      <Text style={theme.type.label}>{label}</Text>
    </View>
  );
}

export function DetailSkeleton() {
  const theme = useTheme();
  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <Skeleton width="100%" height={320} radius={0} />
      <View style={styles.skelBody}>
        <Skeleton width="40%" height={20} />
        <Skeleton width="85%" height={26} />
        <Skeleton width="55%" height={14} />
        <Skeleton width="100%" height={70} />
        <Skeleton width="100%" height={120} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  cta: {minWidth: 150},
  badges: {flexDirection: 'row', gap: 8, flexWrap: 'wrap'},
  pill: {flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4},
  title: {marginTop: 10},
  row: {flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4},
  factRow: {flexDirection: 'row', gap: 10, marginTop: 16, flexWrap: 'wrap'},
  fact: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderWidth: StyleSheet.hairlineWidth},
  offers: {gap: 10},
  offer: {flexDirection: 'row', gap: 10, padding: 12, borderWidth: StyleSheet.hairlineWidth},
  skelBody: {padding: 16, gap: 12},
});
