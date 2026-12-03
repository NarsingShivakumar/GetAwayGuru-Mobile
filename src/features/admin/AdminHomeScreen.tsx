import React from 'react';
import {Alert, RefreshControl, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {ChevronRight, CircleCheck, Eye, LogOut, Map, Palette, Plus, Settings2, Sparkles, TicketPercent, Trash2} from 'lucide-react-native';
import {useAppDispatch, useAppSelector} from '../../app/store';
import {baseApi} from '../../api/baseApi';
import {useAdminDiscountsQuery, useAdminPackagesQuery} from '../../api/endpoints';
import {PressableScale} from '../../components/PressableScale';
import type {RootStackParamList} from '../../navigation/types';
import {useTheme} from '../../theme/useTheme';
import {signedOut} from '../auth/authSlice';
import {clearSession} from '../auth/tokenStorage';
import {AdminHeader, HeaderIconButton, Pill, StatCard, useCardShadow} from './adminUi';

type Route = keyof Pick<RootStackParamList, 'AdminPackages' | 'Discounts' | 'Admin' | 'Developer'>;

const greeting = (hour = new Date().getHours()) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

/** Landing screen of the admin navigator. */
export function AdminHomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const shadow = useCardShadow();
  const dispatch = useAppDispatch();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const username = useAppSelector(s => s.auth.username) ?? 'Admin';
  const themeName = useAppSelector(s => s.config.config.themeName);
  const motif = useAppSelector(s => s.config.config.motif);
  const packages = useAdminPackagesQuery({});
  const discounts = useAdminDiscountsQuery();

  const pkgs = packages.data?.content;
  const live = pkgs?.filter(p => p.active).length;
  const deleted = pkgs ? pkgs.length - (live ?? 0) : undefined;
  const offersOn = discounts.data?.filter(d => d.active).length;
  const refreshing = (packages.isFetching || discounts.isFetching) && !packages.isLoading;

  const confirmSignOut = () =>
    Alert.alert('Sign out?', 'You will return to the traveller app.', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await clearSession();
          dispatch(baseApi.util.resetApiState());
          dispatch(signedOut());
        },
      },
    ]);

  const tiles: {route: Route; title: string; subtitle: string; icon: React.ReactNode}[] = [
    {route: 'AdminPackages', title: 'Packages', subtitle: 'Edit details, prices and photos', icon: <Map size={22} color={theme.colors.primary} />},
    {route: 'Discounts', title: 'Offers & discounts', subtitle: 'Festive, anniversary, seasonal, flash sales', icon: <TicketPercent size={22} color={theme.colors.primary} />},
    {route: 'Admin', title: 'Campaigns & themes', subtitle: 'Diwali, Christmas… preview, publish, roll back', icon: <Palette size={22} color={theme.colors.primary} />},
    {route: 'Developer', title: 'Developer', subtitle: 'API address and config status', icon: <Settings2 size={22} color={theme.colors.primary} />},
  ];

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <ScrollView
        contentContainerStyle={[styles.body, {paddingBottom: insets.bottom + 28}]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={theme.colors.primary}
            onRefresh={() => {
              packages.refetch();
              discounts.refetch();
            }}
          />
        }>
        <AdminHeader
          title={`${greeting()}, ${username}`}
          subtitle="Admin console"
          right={<HeaderIconButton icon={<LogOut size={20} color={theme.colors.onPrimary} />} label="Sign out" onPress={confirmSignOut} />}>
          <View style={styles.statRow}>
            <StatCard label="Live packages" value={live} loading={packages.isLoading} icon={<CircleCheck size={18} color={theme.colors.success} />} />
            <StatCard label="Deleted" value={deleted} loading={packages.isLoading} icon={<Trash2 size={18} color={theme.colors.error} />} />
            <StatCard label="Offers on" value={offersOn} loading={discounts.isLoading} icon={<TicketPercent size={18} color={theme.colors.primary} />} />
          </View>
        </AdminHeader>

        <View style={styles.content}>
          <PressableScale onPress={() => nav.navigate('AdminPackageEditor', undefined)} accessibilityRole="button" accessibilityLabel="Add a new package">
            <LinearGradient
              colors={[theme.colors.accent, theme.colors.primary]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
              style={[styles.cta, shadow, {borderRadius: theme.radius.lg}]}>
              <View style={styles.ctaIcon}>
                <Plus size={26} color={theme.colors.onPrimary} />
              </View>
              <View style={styles.flex}>
                <Text style={[theme.type.heading, {color: theme.colors.onPrimary}]}>Add a new package</Text>
                <Text style={[theme.type.caption, {color: theme.colors.onPrimary, opacity: 0.9}]}>Photo, price and details in one go</Text>
              </View>
              <ChevronRight size={22} color={theme.colors.onPrimary} />
            </LinearGradient>
          </PressableScale>

          <PressableScale
            onPress={() => nav.navigate('Admin')}
            accessibilityRole="button"
            accessibilityLabel={`Active theme ${themeName}. Open campaigns and themes`}
            style={[styles.themeCard, shadow, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg}]}>
            <View style={[styles.themeIcon, {backgroundColor: theme.colors.primarySoft}]}>
              <Sparkles size={20} color={theme.colors.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={theme.type.caption}>Travellers currently see</Text>
              <Text style={theme.type.heading} numberOfLines={1}>
                {themeName}
              </Text>
            </View>
            {motif !== 'none' ? <Pill label={motif} icon={<Eye size={12} color={theme.colors.primary} />} /> : null}
          </PressableScale>

          <Text style={[theme.type.label, styles.sectionLabel]}>MANAGE</Text>
          {tiles.map(t => (
            <PressableScale
              key={t.route}
              onPress={() => nav.navigate(t.route)}
              accessibilityRole="button"
              accessibilityLabel={t.title}
              style={[styles.tile, shadow, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg}]}>
              <View style={[styles.icon, {backgroundColor: theme.colors.primarySoft}]}>{t.icon}</View>
              <View style={styles.flex}>
                <Text style={theme.type.heading}>{t.title}</Text>
                <Text style={theme.type.caption}>{t.subtitle}</Text>
              </View>
              <ChevronRight size={20} color={theme.colors.textSecondary} />
            </PressableScale>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  body: {},
  statRow: {flexDirection: 'row', gap: 10},
  content: {paddingHorizontal: 16, paddingTop: 16, gap: 12},
  cta: {flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16},
  ctaIcon: {width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center'},
  themeCard: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14},
  themeIcon: {width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  sectionLabel: {marginTop: 6, letterSpacing: 1},
  tile: {flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14},
  icon: {width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
});
