import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {useNavigation, useRoute, type RouteProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Animated, {FadeIn, FadeInDown, LinearTransition} from 'react-native-reanimated';
import {ArrowUpDown, Search, SearchX, SlidersHorizontal, X} from 'lucide-react-native';
import {usePackagesQuery} from '../api/catalogApi';
import {errorMessage} from '../../../api/apiError';
import type {CatalogQuery, PackageCategory, SortKey} from '../types/catalog.types';
import {GradientHeader} from '../../../shared/components/layout/GradientHeader';
import {Chip} from '../../../shared/components/ui/Chip';
import {ListingCard, packageToListing, type Listing} from '../components/ListingCard';
import {ListingCardSkeleton} from '../../../shared/components/ui/Skeleton';
import {EmptyState, ErrorState} from '../../../shared/components/feedback/StateViews';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import type {RootStackParamList, TabParamList} from '../../../navigation/navigation.types';
import {useFlags, useTheme, useTitles} from '../../../theme/useTheme';
import {useDebouncedValue} from '../../../shared/hooks/useDebounce';
import {CATEGORY_LABEL} from '../utils/listing';
import {activeFilterCount, BUDGETS, EMPTY_FILTERS, FilterSheet, type Filters} from '../components/FilterSheet';

const PAGE_SIZE = 10;
const CATEGORY_EMOJI: Record<PackageCategory, string> = {affordable: '💸', luxury: '✨', coupleFriendly: '💞'};
const SORTS: {key: SortKey; label: string}[] = [
  {key: 'recommended', label: 'Recommended'},
  {key: 'price_asc', label: 'Price: low to high'},
  {key: 'price_desc', label: 'Price: high to low'},
  {key: 'name_asc', label: 'Name A–Z'},
];

/** OYO-style listings on GET /GetAwayGuru/packages: debounced search, sort, gesture filter sheet, infinite scroll. */
export function ExploreScreen() {
  const theme = useTheme();
  const flags = useFlags();
  const titles = useTitles();
  const insets = useSafeAreaInsets();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<TabParamList, 'explore'>>();

  const [text, setText] = useState('');
  const [location, setLocation] = useState<string | undefined>();
  const [sort, setSort] = useState<SortKey>('recommended');
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<Listing[]>([]);
  const q = useDebouncedValue(text.trim(), 350);

  // Apply navigation params (home chips, destination tiles, CTAs).
  const params = route.params;
  useEffect(() => {
    if (!params) return;
    setText(params.q ?? '');
    setLocation(params.location);
    setFilters({category: params.category});
  }, [params?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const query: CatalogQuery = useMemo(() => {
    const budget = BUDGETS.find(b => b.key === filters.budget);
    return {
      q: flags.search ? q || undefined : undefined,
      location,
      category: filters.category,
      minPrice: budget?.min,
      maxPrice: budget?.max,
      sort,
      size: PAGE_SIZE,
    };
  }, [filters, q, location, sort, flags.search]);

  const queryKey = JSON.stringify(query);
  useEffect(() => {
    setPage(0);
    setItems([]);
  }, [queryKey]);

  const result = usePackagesQuery({...query, page}, {skip: !flags.packages});
  const totalPages = result.data?.totalPages ?? 0;

  // Merge pages; stable keys + de-dupe protect against shifting server pages.
  // currentData is undefined while new args load, so stale pages never leak in.
  const current = result.currentData;
  useEffect(() => {
    if (!current || current.page !== page) return;
    const next = current.content.map(packageToListing);
    setItems(prev => {
      const base = current.page === 0 ? [] : prev;
      const seen = new Set(base.map(i => i.id));
      return [...base, ...next.filter(i => !seen.has(i.id))];
    });
  }, [current, queryKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = useCallback(() => {
    if (!result.isFetching && !result.isError && page + 1 < totalPages) setPage(p => p + 1);
  }, [result.isFetching, result.isError, page, totalPages]);

  const open = useCallback((l: Listing) => nav.navigate('PackageDetail', {id: l.id}), [nav]);

  const filterCount = activeFilterCount(filters) + (location ? 1 : 0);
  // "No matches" is shown only when the server itself returned an empty first page. Until then (loading, a new search,
  // or the render between the response arriving and the merged list being set) a skeleton is shown, so it never flashes.
  const serverEmpty = !!current && current.page === 0 && current.content.length === 0 && !result.isFetching;
  const initialLoading = items.length === 0 && !serverEmpty && !result.isError;
  const cycleSort = () => setSort(s => SORTS[(SORTS.findIndex(x => x.key === s) + 1) % SORTS.length].key);
  const clearAll = () => {
    setText('');
    setLocation(undefined);
    setFilters(EMPTY_FILTERS);
  };

  if (!flags.packages) {
    return (
      <View style={[styles.flex, {backgroundColor: theme.colors.background, paddingTop: insets.top}]}>
        <EmptyState title="Exploring is paused" message="Holiday packages are temporarily unavailable. Please check back soon." />
      </View>
    );
  }

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <GradientHeader title={titles.explore} subtitle="Hand-picked trips, one tap away">
        {flags.search ? (
          <View style={[styles.searchBox, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.pill, shadowOpacity: theme.isDark ? 0 : 0.18}]}>
            <Search size={20} color={theme.colors.primary} />
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Search Goa, Kerala, Ladakh…"
              placeholderTextColor={theme.colors.textSecondary}
              style={[theme.type.body, styles.input]}
              returnKeyType="search"
              autoCorrect={false}
              accessibilityLabel="Search packages"
            />
            {text ? (
              <Pressable onPress={() => setText('')} hitSlop={12} accessibilityLabel="Clear search" style={styles.clear}>
                <X size={18} color={theme.colors.textSecondary} />
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </GradientHeader>

      <View style={styles.header}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quick}>
          <Chip label="All" selected={!filters.category} onPress={() => setFilters(f => ({...f, category: undefined}))} />
          {(Object.keys(CATEGORY_LABEL) as PackageCategory[]).map(c => (
            <Chip key={c} label={`${CATEGORY_EMOJI[c]} ${CATEGORY_LABEL[c]}`} selected={filters.category === c} onPress={() => setFilters(f => ({...f, category: f.category === c ? undefined : c}))} />
          ))}
        </ScrollView>

        <View style={styles.toolbar}>
          <PressableScale
            onPress={() => setSheetOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Filters${filterCount ? `, ${filterCount} active` : ''}`}
            style={[styles.toolBtn, {borderColor: filterCount ? theme.colors.primary : theme.colors.border, borderRadius: theme.radius.pill, backgroundColor: theme.colors.surface}]}>
            <SlidersHorizontal size={16} color={theme.colors.primary} />
            <Text style={theme.type.label}>Filters</Text>
            {filterCount ? (
              <View style={[styles.count, {backgroundColor: theme.colors.primary}]}>
                <Text style={[theme.type.caption, {color: theme.colors.onPrimary, fontWeight: '800'}]}>{filterCount}</Text>
              </View>
            ) : null}
          </PressableScale>
          <PressableScale
            onPress={cycleSort}
            accessibilityRole="button"
            accessibilityLabel={`Sort: ${SORTS.find(s => s.key === sort)?.label}. Tap to change`}
            style={[styles.toolBtn, {borderColor: theme.colors.border, borderRadius: theme.radius.pill, backgroundColor: theme.colors.surface}]}>
            <ArrowUpDown size={16} color={theme.colors.primary} />
            <Text style={theme.type.label}>{SORTS.find(s => s.key === sort)?.label}</Text>
          </PressableScale>
        </View>

        {location ? (
          <Animated.View entering={FadeIn} style={styles.activeRow}>
            {location ? <Chip label={`📍 ${location}`} selected onPress={() => setLocation(undefined)} icon={<X size={14} color={theme.colors.onPrimary} />} /> : null}
          </Animated.View>
        ) : null}
      </View>

      {result.isError && page === 0 ? (
        <ErrorState message={errorMessage(result.error)} onRetry={result.refetch} />
      ) : (
        <Animated.FlatList
          data={initialLoading ? [] : items}
          keyExtractor={i => String(i.id)}
          renderItem={({item, index}) => (
            <Animated.View entering={FadeInDown.delay((index % PAGE_SIZE) * 60).springify().damping(16)}>
              <ListingCard item={item} onPress={open} />
            </Animated.View>
          )}
          contentContainerStyle={styles.list}
          itemLayoutAnimation={LinearTransition}
          onEndReached={loadMore}
          onEndReachedThreshold={0.6}
          initialNumToRender={4}
          maxToRenderPerBatch={6}
          windowSize={9}
          removeClippedSubviews
          keyboardDismissMode="on-drag"
          ListHeaderComponent={
            result.data && !initialLoading ? (
              <Text style={[theme.type.caption, styles.resultCount]} accessibilityLiveRegion="polite">
                {result.data.totalElements} packages found
              </Text>
            ) : undefined
          }
          ListEmptyComponent={
            initialLoading ? (
              <View>
                <ListingCardSkeleton />
                <ListingCardSkeleton />
              </View>
            ) : (
              <EmptyState
                icon={<SearchX size={30} color={theme.colors.primary} />}
                title="No matches yet"
                message="Try a different destination, widen your budget or clear filters."
                actionLabel={filterCount || text ? 'Clear all' : undefined}
                onAction={clearAll}
              />
            )
          }
          ListFooterComponent={
            result.isFetching && page > 0 ? (
              <ListingCardSkeleton />
            ) : result.isError && page > 0 ? (
              <ErrorState compact message={errorMessage(result.error)} onRetry={result.refetch} />
            ) : undefined
          }
        />
      )}

      <FilterSheet
        visible={sheetOpen}
        value={filters}
        onClose={() => setSheetOpen(false)}
        onApply={f => {
          setFilters(f);
          setSheetOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  header: {paddingHorizontal: 16, gap: 12, paddingTop: 14, paddingBottom: 8},
  quick: {gap: 8, paddingRight: 8},
  searchBox: {flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, minHeight: 50, shadowColor: '#000', shadowRadius: 10, shadowOffset: {width: 0, height: 4}, elevation: 4},
  input: {flex: 1, paddingVertical: 10},
  clear: {minWidth: 32, minHeight: 44, alignItems: 'center', justifyContent: 'center'},
  toolbar: {flexDirection: 'row', gap: 8},
  toolBtn: {flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, minHeight: 44, borderWidth: 1},
  count: {minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5},
  activeRow: {flexDirection: 'row', gap: 8, flexWrap: 'wrap'},
  list: {paddingHorizontal: 16, paddingBottom: 32, flexGrow: 1},
  resultCount: {marginBottom: 10, marginTop: 4},
});
