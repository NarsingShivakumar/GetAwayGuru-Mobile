import React, {useCallback, useMemo, useState} from 'react';
import {FlatList, Pressable, RefreshControl, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Luggage, Lock} from 'lucide-react-native';
import {useBookingsQuery} from '../../api/endpoints';
import {errorMessage} from '../../api/baseApi';
import type {TripsFilter} from '../../api/types';
import {useAppDispatch, useAppSelector} from '../../app/store';
import {Skeleton} from '../../components/Skeleton';
import {EmptyState, ErrorState} from '../../components/StateViews';
import type {RootStackParamList} from '../../navigation/types';
import {useTheme, useTitles} from '../../theme/useTheme';
import {dismissSessionExpired} from '../auth/authSlice';
import {BookingCard} from './BookingCard';
import {tripBucket} from './tripStatus';

const FILTERS: Record<TripsFilter, string> = {upcoming: 'Upcoming', completed: 'Completed', cancelled: 'Cancelled'};

export function TripsScreen() {
  const theme = useTheme();
  const titles = useTitles();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const auth = useAppSelector(s => s.auth);
  const [filter, setFilter] = useState<TripsFilter>('upcoming');
  const signedIn = auth.status === 'signedIn';
  const {data, isLoading, isFetching, isError, error, refetch} = useBookingsQuery(undefined, {skip: !signedIn});
  const trips = useMemo(() => (data?.content ?? []).filter(b => tripBucket(b) === filter), [data, filter]);
  const open = useCallback((id: number) => nav.navigate('TripDetail', {id}), [nav]);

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
          <View style={[styles.segment, {backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill}]} accessibilityRole="tablist">
            {(Object.keys(FILTERS) as TripsFilter[]).map(f => {
              const selected = f === filter;
              return (
                <Pressable
                  key={f}
                  onPress={() => setFilter(f)}
                  accessibilityRole="tab"
                  accessibilityState={{selected}}
                  style={[styles.segItem, {borderRadius: theme.radius.pill, backgroundColor: selected ? theme.colors.surface : 'transparent'}]}>
                  <Text style={[theme.type.label, {color: selected ? theme.colors.primary : theme.colors.textSecondary}]}>{FILTERS[f]}</Text>
                </Pressable>
              );
            })}
          </View>
          {isError ? (
            <ErrorState message={errorMessage(error)} onRetry={refetch} />
          ) : (
            <FlatList
              data={isLoading ? [] : trips}
              keyExtractor={b => String(b.id)}
              renderItem={({item}) => <BookingCard booking={item} onPress={open} />}
              contentContainerStyle={styles.list}
              refreshControl={<RefreshControl refreshing={isFetching && !isLoading} onRefresh={() => {
                    refetch();
                  }} tintColor={theme.colors.primary} colors={[theme.colors.primary]} />}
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
                    title={filter === 'upcoming' ? 'No upcoming trips' : `No ${FILTERS[filter].toLowerCase()} trips`}
                    message={filter === 'upcoming' ? 'Your next getaway is a few taps away.' : undefined}
                    actionLabel={filter === 'upcoming' ? 'Explore trips' : undefined}
                    onAction={() => nav.navigate('Tabs', {screen: 'explore'})}
                  />
                )
              }
            />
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
  segItem: {flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center'},
  list: {paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1},
  gap: {gap: 12},
});
