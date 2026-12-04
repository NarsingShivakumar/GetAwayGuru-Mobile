import React, {useMemo, useState} from 'react';
import {FlatList, ScrollView, StyleSheet, Switch, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAdminDiscountsQuery, useSetDiscountStatusMutation} from '../api/adminDiscountsApi';
import {errorMessage} from '../../../../api/apiError';
import type {Discount} from '../../../offers';
import {Chip} from '../../../../shared/components/ui/Chip';
import {OccasionBadge} from '../../../offers';
import {PressableScale} from '../../../../shared/components/ui/PressableScale';
import {AdminHeader} from '../../components/adminUi';
import {EmptyState, ErrorState, LoadingState} from '../../../../shared/components/feedback/StateViews';
import type {RootStackParamList} from '../../../../navigation/navigation.types';
import {useTheme} from '../../../../theme/useTheme';
import {formatDay, toIso} from '../../../../shared/utils/dates';
import {formatINR} from '../../../../shared/utils/format';
import {TEMPLATES, type DiscountTemplate} from '../utils/discountTemplates';

type Bucket = 'live' | 'scheduled' | 'off' | 'ended';
const BUCKETS: Record<Bucket, string> = {live: 'Live', scheduled: 'Scheduled', off: 'Switched off', ended: 'Ended'};

function bucketOf(d: Discount, now = Date.now()): Bucket {
  if (d.endsAt && now >= Date.parse(d.endsAt)) return 'ended';
  if (d.usageLimit != null && d.usedCount >= d.usageLimit) return 'ended';
  if (!d.active) return 'off';
  if (d.startsAt && now < Date.parse(d.startsAt)) return 'scheduled';
  return 'live';
}
const valueLabel = (d: Pick<Discount, 'type' | 'value' | 'maxDiscount'>) =>
  d.type === 'PERCENT' ? `${d.value}% off${d.maxDiscount ? ` (max ${formatINR(d.maxDiscount)})` : ''}` : `${formatINR(d.value)} off`;

/** Admin list of festive / anniversary / seasonal / flash offers with instant on/off. */
export function DiscountsScreen() {
  const theme = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {data, isLoading, error, refetch} = useAdminDiscountsQuery();
  const [setStatus] = useSetDiscountStatusMutation();
  const [bucket, setBucket] = useState<Bucket>('live');
  const list = useMemo(() => (data ?? []).filter(d => bucketOf(d) === bucket), [data, bucket]);

  if (isLoading) return <LoadingState label="Loading offers" />;
  if (error) {
    return (
      <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
        <AdminHeader title="Offers & discounts" back />
        <ErrorState message={errorMessage(error)} onRetry={refetch} />
      </View>
    );
  }

  const renderItem = ({item: d}: {item: Discount}) => (
    <PressableScale
      onPress={() => nav.navigate('DiscountEditor', {id: d.id})}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${d.name}`}
      scaleTo={0.98}
      style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg}]}>
      <View style={styles.flex}>
        <View style={styles.row}>
          <OccasionBadge occasion={d.occasion} />
          <Text style={[theme.type.caption, {fontWeight: '800'}]}>{d.code ?? 'Automatic sale'}</Text>
        </View>
        <Text style={theme.type.heading}>{d.name}</Text>
        <Text style={theme.type.body}>{valueLabel(d)}</Text>
        <Text style={theme.type.caption}>
          {[
            d.scope !== 'ALL' ? `${d.scope.toLowerCase()}: ${d.scopeValue}` : 'All packages',
            d.minOrderAmount ? `min ${formatINR(d.minOrderAmount)}` : null,
            d.startsAt || d.endsAt ? `${d.startsAt ? formatDay(toIso(new Date(d.startsAt))) : 'now'} → ${d.endsAt ? formatDay(toIso(new Date(d.endsAt))) : 'open'}` : null,
            `${d.usedCount}${d.usageLimit ? `/${d.usageLimit}` : ''} used`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>
      <Switch
        value={d.active}
        onValueChange={active => {
          setStatus({id: d.id, active});
        }}
        accessibilityLabel={`${d.active ? 'Switch off' : 'Switch on'} ${d.name}`}
        trackColor={{true: theme.colors.primary, false: theme.colors.border}}
      />
    </PressableScale>
  );

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <AdminHeader title="Offers & discounts" subtitle="Festive, anniversary, seasonal and flash" back />
      <FlatList
        data={list}
        keyExtractor={d => String(d.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={theme.type.heading}>Create from a template</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {(Object.keys(TEMPLATES) as DiscountTemplate[]).map(t => (
                <Chip key={t} label={TEMPLATES[t].label} onPress={() => nav.navigate('DiscountEditor', {template: t})} />
              ))}
            </ScrollView>
            <View style={[styles.segment, {backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill}]}>
              {(Object.keys(BUCKETS) as Bucket[]).map(b => (
                <PressableScale
                  key={b}
                  onPress={() => setBucket(b)}
                  accessibilityRole="tab"
                  accessibilityState={{selected: b === bucket}}
                  style={[styles.segItem, {borderRadius: theme.radius.pill, backgroundColor: b === bucket ? theme.colors.surface : 'transparent'}]}>
                  <Text style={[theme.type.caption, {fontWeight: '800', color: b === bucket ? theme.colors.primary : theme.colors.textSecondary}]}>
                    {BUCKETS[b]} ({(data ?? []).filter(d => bucketOf(d) === b).length})
                  </Text>
                </PressableScale>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={<EmptyState title={`No ${BUCKETS[bucket].toLowerCase()} offers`} message="Use a template above to launch a festive or anniversary offer." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  list: {padding: 16, gap: 12, flexGrow: 1},
  header: {gap: 12, marginBottom: 4},
  chips: {gap: 8},
  segment: {flexDirection: 'row', padding: 4},
  segItem: {flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center'},
  card: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: StyleSheet.hairlineWidth},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8},
});
