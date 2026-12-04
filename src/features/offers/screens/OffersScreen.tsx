import React from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {Clock, TicketPercent, Zap} from 'lucide-react-native';
import {useOffersQuery} from '../api/offersApi';
import {errorMessage} from '../../../api/apiError';
import type {Offer} from '../types/offers.types';
import {OccasionBadge, OCCASION_META} from '../components/OccasionBadge';
import {ScreenHeader} from '../../../shared/components/layout/ScreenHeader';
import {Skeleton} from '../../../shared/components/ui/Skeleton';
import {EmptyState, ErrorState} from '../../../shared/components/feedback/StateViews';
import {useTheme} from '../../../theme/useTheme';
import {formatDay, toIso} from '../../../shared/utils/dates';
import {formatINR} from '../../../shared/utils/format';

/** Terms written from the server's numbers — nothing hard-coded per campaign. */
export function offerTerms(o: Offer): string {
  const parts: string[] = [];
  if (o.maxDiscount) parts.push(`up to ${formatINR(o.maxDiscount)}`);
  if (o.minOrderAmount) parts.push(`on orders above ${formatINR(o.minOrderAmount)}`);
  if (o.scope === 'LOCATION' && o.scopeValue) parts.push(`for ${o.scopeValue}`);
  if (o.scope === 'CATEGORY' && o.scopeValue) parts.push(`on ${o.scopeValue === 'coupleFriendly' ? 'couple' : o.scopeValue} holidays`);
  return parts.join(' · ');
}

export function OffersScreen() {
  const theme = useTheme();
  const {data, isLoading, error, refetch} = useOffersQuery();

  const renderOffer = ({item, index}: {item: Offer; index: number}) => {
    const tone = OCCASION_META[item.occasion].tone(theme);
    return (
      <Animated.View entering={FadeInDown.delay(index * 60).springify().damping(18)} style={[styles.card, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
        <LinearGradient colors={[tone, theme.colors.primary]} start={{x: 0, y: 0}} end={{x: 0, y: 1}} style={[styles.stub, {borderTopLeftRadius: theme.radius.lg, borderBottomLeftRadius: theme.radius.lg}]}>
          {item.automatic ? <Zap size={22} color="#FFFFFF" /> : <TicketPercent size={22} color="#FFFFFF" />}
          <Text style={styles.stubText} numberOfLines={2}>
            {item.label.replace(' off', '\nOFF')}
          </Text>
        </LinearGradient>
        <View style={styles.body}>
          <OccasionBadge occasion={item.occasion} />
          <Text style={theme.type.heading}>{item.name}</Text>
          {item.description ? <Text style={[theme.type.body, {color: theme.colors.textSecondary}]}>{item.description}</Text> : null}
          {offerTerms(item) ? <Text style={theme.type.caption}>{offerTerms(item)}</Text> : null}
          <View style={styles.footer}>
            {item.code ? (
              <View style={[styles.code, {borderColor: theme.colors.primary, borderRadius: theme.radius.sm}]} accessibilityLabel={`Coupon code ${item.code.split('').join(' ')}`}>
                <Text style={[theme.type.label, {color: theme.colors.primary, letterSpacing: 1.5}]} selectable>
                  {item.code}
                </Text>
              </View>
            ) : (
              <Text style={[theme.type.label, {color: theme.colors.success}]}>Applied automatically</Text>
            )}
            {item.endsAt ? (
              <View style={styles.row}>
                <Clock size={13} color={theme.colors.textSecondary} />
                <Text style={theme.type.caption}>Ends {formatDay(toIso(new Date(item.endsAt)))}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <ScreenHeader title="Offers" subtitle="Festive, anniversary & seasonal deals" back />
      {error ? (
        <ErrorState message={errorMessage(error)} onRetry={refetch} />
      ) : (
        <FlatList
          data={isLoading ? [] : data ?? []}
          keyExtractor={o => o.code ?? o.name}
          renderItem={renderOffer}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            isLoading ? (
              <View style={styles.gap}>
                {[0, 1, 2].map(i => (
                  <Skeleton key={i} width="100%" height={130} radius={theme.radius.lg} />
                ))}
              </View>
            ) : (
              <EmptyState icon={<TicketPercent size={28} color={theme.colors.primary} />} title="No live offers right now" message="Festive and anniversary deals appear here as soon as they go live." />
            )
          }
          ListFooterComponent={
            data?.length ? <Text style={[theme.type.caption, styles.note]}>Coupons are validated at checkout. One coupon per booking.</Text> : undefined
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  list: {padding: 16, gap: 12, flexGrow: 1},
  gap: {gap: 12},
  card: {flexDirection: 'row', borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden'},
  stub: {width: 92, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 8},
  stubText: {color: '#FFFFFF', fontWeight: '900', fontSize: 16, textAlign: 'center'},
  body: {flex: 1, padding: 14, gap: 4},
  footer: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, gap: 8, flexWrap: 'wrap'},
  code: {borderWidth: 1.5, borderStyle: 'dashed', paddingHorizontal: 10, paddingVertical: 5},
  row: {flexDirection: 'row', alignItems: 'center', gap: 4},
  note: {textAlign: 'center', marginTop: 8},
});
