import React, {useCallback} from 'react';
import {FlatList, StyleSheet, View} from 'react-native';
import type {HomeSection} from '../../remoteConfig';
import {usePackagesQuery} from '../../catalog';
import {errorMessage} from '../../../api/apiError';
import {ListingCard, packageToListing, type Listing} from '../../catalog';
import {SectionHeader} from '../../../shared/components/layout/SectionHeader';
import {ListingCardSkeleton} from '../../../shared/components/ui/Skeleton';
import {ErrorState} from '../../../shared/components/feedback/StateViews';
import {onColoredBackground} from './SectionShell';
import {useNavigateActions} from '../hooks/useCtaHandler';

const CARD_W = 272;

function CarouselBody({section, items, loading, error, onRetry}: {section: HomeSection; items: Listing[]; loading: boolean; error?: unknown; onRetry: () => void}) {
  const {runCta, nav} = useNavigateActions();
  const open = useCallback(
    (l: Listing) => nav.navigate('PackageDetail', {id: l.id}),
    [nav],
  );
  if (!loading && !error && items.length === 0) return null; // nothing to show → hide quietly
  return (
    <View>
      <SectionHeader
        title={section.title}
        subtitle={section.subtitle}
        light={onColoredBackground(section)}
        ctaLabel={section.cta?.label}
        onCta={section.cta ? () => runCta(section.cta!) : undefined}
      />
      {loading ? (
        <View style={styles.row}>
          <ListingCardSkeleton width={CARD_W} />
          <ListingCardSkeleton width={CARD_W} />
        </View>
      ) : error ? (
        <ErrorState compact message={errorMessage(error)} onRetry={onRetry} />
      ) : (
        <FlatList
          horizontal
          data={items}
          keyExtractor={i => `${i.type}-${i.id}`}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
          snapToInterval={CARD_W + 14}
          decelerationRate="fast"
          initialNumToRender={3}
          windowSize={5}
          renderItem={({item}) => <ListingCard item={item} onPress={open} width={CARD_W} compact />}
        />
      )}
    </View>
  );
}

/** Backend-supplied ids (section.items[].targetId) pin the order; otherwise "recommended". */
const pinOrder = <T extends {id: number}>(list: T[], section: HomeSection) => {
  const ids = section.items.map(i => Number(i.targetId)).filter(Number.isFinite);
  if (!ids.length) return list;
  const byId = new Map(list.map(x => [x.id, x]));
  return ids.map(id => byId.get(id)).filter((x): x is T => !!x);
};

export function PackageCarousel({section}: {section: HomeSection}) {
  const {data, isLoading, error, refetch} = usePackagesQuery({sort: 'recommended', size: section.items.length ? 50 : 8});
  return (
    <CarouselBody
      section={section}
      items={pinOrder(data?.content ?? [], section).map(packageToListing)}
      loading={isLoading}
      error={error}
      onRetry={refetch}
    />
  );
}

/**
 * Stays need stay/room inventory on the backend, which this branch doesn't have yet. The config seeds
 * `stays: false`, so this section stays hidden; it renders nothing rather than calling a missing API.
 */
export function StayCarousel(_props: {section: HomeSection}) {
  return null;
}

const styles = StyleSheet.create({
  list: {paddingHorizontal: 16, gap: 14, paddingBottom: 6},
  row: {flexDirection: 'row', gap: 14, paddingHorizontal: 16},
});
