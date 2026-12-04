import React, {useCallback, useMemo, useState} from 'react';
import {RefreshControl, StatusBar, StyleSheet, Text, View} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useIsFocused} from '@react-navigation/native';
import {Search, WifiOff} from 'lucide-react-native';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {baseApi} from '../../../api/baseApi';
import {syncConfig} from '../../remoteConfig';
import {visibleSections} from '../../remoteConfig';
import type {HomeSection} from '../../remoteConfig';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {useFlags, useTheme, useTitles} from '../../../theme/useTheme';
import {HomeScrollContext} from '../utils/HomeScroll';
import {SectionRenderer} from '../components/SectionRenderer';
import {useNavigateActions} from '../hooks/useCtaHandler';

const COLLAPSE_AT = 220;

/** Config-driven home: ordered sections from the backend, collapsing header with persistent search. */
export function HomeScreen() {
  const theme = useTheme();
  const flags = useFlags();
  const titles = useTitles();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const focused = useIsFocused();
  const config = useAppSelector(s => s.config.config);
  const configError = useAppSelector(s => s.config.lastError);
  const configSource = useAppSelector(s => s.config.source);
  const username = useAppSelector(s => s.auth.username);
  const sections = useMemo(() => visibleSections(config), [config]);
  const hasHero = sections[0]?.type === 'hero_banner';
  const {openExplore} = useNavigateActions();
  const [refreshing, setRefreshing] = useState(false);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    scrollY.value = e.contentOffset.y;
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    dispatch(baseApi.util.invalidateTags(['Packages', 'Stays']));
    await dispatch(syncConfig());
    setRefreshing(false);
  }, [dispatch]);

  // Header goes from transparent (over hero photo) to a solid themed bar.
  const headerBg = useAnimatedStyle(() => {
    const p = hasHero ? interpolate(scrollY.value, [COLLAPSE_AT - 80, COLLAPSE_AT], [0, 1], Extrapolation.CLAMP) : 1;
    return {
      backgroundColor: interpolateColor(p, [0, 1], ['rgba(0,0,0,0)', theme.colors.background]),
      borderBottomColor: interpolateColor(p, [0, 1], ['rgba(0,0,0,0)', theme.colors.border]),
    };
  });
  const brandColor = useAnimatedStyle(() => {
    const p = hasHero ? interpolate(scrollY.value, [COLLAPSE_AT - 80, COLLAPSE_AT], [0, 1], Extrapolation.CLAMP) : 1;
    return {color: interpolateColor(p, [0, 1], ['#FFFFFF', theme.colors.textPrimary])};
  });
  const compactTitle = useAnimatedStyle(() => ({
    opacity: hasHero ? interpolate(scrollY.value, [COLLAPSE_AT - 40, COLLAPSE_AT + 20], [0, 1], Extrapolation.CLAMP) : 1,
  }));

  const renderItem = useCallback(({item, index}: {item: HomeSection; index: number}) => <SectionRenderer section={item} index={index} />, []);

  const statusStyle = hasHero ? 'light-content' : theme.isDark ? 'light-content' : 'dark-content';

  return (
    <HomeScrollContext.Provider value={scrollY}>
      <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
        {focused ? <StatusBar barStyle={statusStyle} /> : null}
        <Animated.FlatList
          data={sections}
          keyExtractor={s => s.id}
          renderItem={renderItem}
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{paddingTop: hasHero ? 0 : insets.top + 120, paddingBottom: 32}}
          showsVerticalScrollIndicator={false}
          initialNumToRender={4}
          windowSize={7}
          removeClippedSubviews
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
              progressViewOffset={insets.top + 100}
            />
          }
        />

        {/* Collapsing header: brand + persistent search entry point */}
        <Animated.View style={[styles.header, {paddingTop: insets.top + 6}, headerBg]}>
          <View style={styles.brandRow}>
            <View style={styles.flex}>
              <Animated.Text style={[theme.type.heading, styles.brand, brandColor]} accessibilityRole="header">
                GetAway<Text style={{color: theme.colors.accent}}>Guru</Text>
              </Animated.Text>
              <Animated.Text style={[theme.type.caption, {color: theme.colors.textSecondary}, compactTitle]} numberOfLines={1}>
                {titles.home}
              </Animated.Text>
            </View>
            {username ? (
              <View style={[styles.avatar, {backgroundColor: theme.colors.accent}]} accessibilityLabel={`Signed in as ${username}`}>
                <Text style={[theme.type.label, {color: theme.colors.onAccent}]}>{username.slice(0, 1).toUpperCase()}</Text>
              </View>
            ) : null}
          </View>
          {flags.search ? (
            <PressableScale
              onPress={() => openExplore({})}
              accessibilityRole="search"
              accessibilityLabel="Search destinations, hotels and packages"
              style={[
                styles.search,
                {backgroundColor: theme.colors.surface, borderRadius: theme.radius.pill, borderColor: theme.colors.border, elevation: 4},
              ]}>
              <Search size={20} color={theme.colors.primary} />
              <Text style={[theme.type.body, {color: theme.colors.textSecondary}]} numberOfLines={1}>
                Search Goa, Manali, resorts…
              </Text>
            </PressableScale>
          ) : null}
        </Animated.View>

        {configError && configSource !== 'network' ? (
          <PressableScale
            onPress={() => {
              dispatch(syncConfig());
            }}
            accessibilityRole="button"
            accessibilityLabel={`${configError}. Tap to retry`}
            accessibilityLiveRegion="polite"
            style={[styles.offline, {backgroundColor: theme.colors.textPrimary}]}>
            <WifiOff size={18} color={theme.colors.background} />
            <View style={styles.flex}>
              <Text style={[theme.type.bodyStrong, {color: theme.colors.background}]} numberOfLines={3}>
                {configError}
              </Text>
              <Text style={[theme.type.caption, {color: theme.colors.background, opacity: 0.8}]}>
                Showing {configSource === 'cache' ? 'your last saved' : 'the default'} home screen · Tap to retry
              </Text>
            </View>
          </PressableScale>
        ) : null}
      </View>
    </HomeScrollContext.Provider>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  header: {position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth, gap: 10},
  brandRow: {flexDirection: 'row', alignItems: 'center', minHeight: 40},
  brand: {fontSize: 20, fontWeight: '900', letterSpacing: -0.4},
  avatar: {width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center'},
  search: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
  },
  offline: {position: 'absolute', bottom: 16, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16},
});
