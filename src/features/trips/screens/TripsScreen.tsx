import React, {useCallback, useMemo, useRef, useState} from 'react';
import {FlatList, Pressable, RefreshControl, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent} from 'react-native';
import Animated, {FadeInDown, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue} from 'react-native-reanimated';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Luggage, Lock} from 'lucide-react-native';
import {useBookingsQuery} from '../../booking';
import {errorMessage} from '../../../api/apiError';
import type {TripsFilter} from '../../booking';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {Skeleton} from '../../../shared/components/ui/Skeleton';
import {EmptyState, ErrorState} from '../../../shared/components/feedback/StateViews';
import type {RootStackParamList} from '../../../navigation/navigation.types';
import {useTheme, useTitles} from '../../../theme/useTheme';
import {dismissSessionExpired} from '../../auth';
import {BookingCard} from '../components/BookingCard';
import {tripBucket} from '../utils/tripStatus';

const FILTERS: Record<TripsFilter, string> = {upcoming: 'Upcoming', completed: 'Completed', cancelled: 'Cancelled'};
const ORDER = Object.keys(FILTERS) as TripsFilter[];

export function TripsScreen() {
  const theme = useTheme();
  const titles = useTitles();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const auth = useAppSelector(s => s.auth);
  const {width} = useWindowDimensions();
  const [filter, setFilter] = useState<TripsFilter>('upcoming');
  const [segWidth, setSegWidth] = useState(0);
  const pager = useRef<Animated.ScrollView>(null);
  const scrollX = useSharedValue(0);
  const signedIn = auth.status === 'signedIn';
  const {data, isLoading, isFetching, isError, error, refetch} = useBookingsQuery(undefined, {skip: !signedIn});
  const byFilter = useMemo(() => {
    const out: Record<TripsFilter, NonNullable<typeof data>['content']> = {upcoming: [], completed: [], cancelled: []};
    for (const b of data?.content ?? []) out[tripBucket(b)].push(b);
    return out;
  }, [data]);
  const open = useCallback((id: number) => nav.navigate('TripDetail', {id}), [nav]);

  const onScroll = useAnimatedScrollHandler(e => {
    scrollX.value = e.contentOffset.x;
  });
  const onPageSettled = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = ORDER[Math.round(e.nativeEvent.contentOffset.x / width)];
    if (next) setFilter(next);
  };
  const goTo = (f: TripsFilter) => {
    setFilter(f);
    pager.current?.scrollTo({x: ORDER.indexOf(f) * width, animated: true});
  };
  const thumbWidth = segWidth ? (segWidth - 8) / ORDER.length : 0;
  const thumb = useAnimatedStyle(() => ({transform: [{translateX: (scrollX.value / width) * thumbWidth}]}));

  const goLogin = () => {
    dispatch(dismissSessionExpired());
    nav.navigate('Login');
  };

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background, paddingTop: insets.top + 8}]}>
      <Text style={[theme.type.title, styles.title]} accessibilityRole="header">
        {titles.bookings}
      </Text>
      {!signedIn ? (
        <EmptyState
          icon={<Lock size={28} color={theme.colors.primary} />}
          title={auth.sessionExpired ? 'Your session expired' : 'Sign in to see your trips'}
          message={auth.sessionExpired ? 'For your security we signed you out. Sign in again to continue.' : 'Bookings you make will appear here.'}
          actionLabel="Sign in"
          onAction={goLogin}
        />
      ) : (
        <>
          <View
            style={[styles.segment, {backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill}]}
            accessibilityRole="tablist"
            onLayout={(e: LayoutChangeEvent) => setSegWidth(e.nativeEvent.layout.width)}>
            {thumbWidth ? <Animated.View style={[styles.thumb, {width: thumbWidth, backgroundColor: theme.colors.surface, borderRadius: theme.radius.pill}, thumb]} /> : null}
            {ORDER.map(f => {
              const selected = f === filter;
              const count = byFilter[f].length;
              return (
                <Pressable key={f} onPress={() => goTo(f)} accessibilityRole="tab" accessibilityState={{selected}} style={styles.segItem}>
                  <Text style={[theme.type.label, {color: selected ? theme.colors.primary : theme.colors.textSecondary}]}>{FILTERS[f]}</Text>
                  {count ? (
                    <View style={[styles.count, {backgroundColor: selected ? theme.colors.primary : theme.colors.border}]}>
                      <Text style={[theme.type.caption, {color: selected ? theme.colors.onPrimary : theme.colors.textSecondary, fontWeight: '800'}]}>{count}</Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
          {isError ? (
            <ErrorState message={errorMessage(error)} onRetry={refetch} />
          ) : (
            // Swipe sideways to move between Upcoming, Completed and Cancelled.
            <Animated.ScrollView
              ref={pager}
              horizontal
              pagingEnabled
              bounces={false}
              showsHorizontalScrollIndicator={false}
              onScroll={onScroll}
              scrollEventThrottle={16}
              onMomentumScrollEnd={onPageSettled}
              style={styles.flex}>
              {ORDER.map(f => (
                <View key={f} style={{width}}>
                  <FlatList
                    data={isLoading ? [] : byFilter[f]}
                    keyExtractor={b => String(b.id)}
                    renderItem={({item, index}) => (
                      <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 60).springify().damping(16)}>
                        <BookingCard booking={item} onPress={open} />
                      </Animated.View>
                    )}
                    contentContainerStyle={styles.list}
                    nestedScrollEnabled
                    refreshControl={
                      <RefreshControl
                        refreshing={isFetching && !isLoading}
                        onRefresh={() => {
                          refetch();
                        }}
                        tintColor={theme.colors.primary}
                        colors={[theme.colors.primary]}
                      />
                    }
                    ListEmptyComponent={
                      isLoading ? (
                        <View style={styles.gap}>
                          {[0, 1, 2].map(i => (
                            <Skeleton key={i} width="100%" height={128} radius={theme.radius.lg} />
                          ))}
                        </View>
                      ) : (
                        <EmptyState
                          icon={<Luggage size={28} color={theme.colors.primary} />}
                          title={f === 'upcoming' ? 'No upcoming trips' : `No ${FILTERS[f].toLowerCase()} trips`}
                          message={f === 'upcoming' ? 'Your next getaway is a few taps away.' : 'Swipe to see your other trips.'}
                          actionLabel={f === 'upcoming' ? 'Explore trips' : undefined}
                          onAction={() => nav.navigate('Tabs', {screen: 'explore'})}
                        />
                      )
                    }
                  />
                </View>
              ))}
            </Animated.ScrollView>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  title: {paddingHorizontal: 16, marginBottom: 12},
  segment: {flexDirection: 'row', padding: 4, marginHorizontal: 16, marginBottom: 12},
  thumb: {position: 'absolute', top: 4, bottom: 4, left: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: {width: 0, height: 2}, elevation: 2},
  segItem: {flex: 1, minHeight: 42, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center'},
  count: {minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5},
  list: {paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1},
  gap: {gap: 12},
});
