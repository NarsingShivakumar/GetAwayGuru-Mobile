import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ChevronRight, LogOut, Palette, Settings2, ShieldCheck, TicketPercent, User} from 'lucide-react-native';
import {useAppDispatch, useAppSelector} from '../../app/store';
import {baseApi} from '../../api/baseApi';
import {Button} from '../../components/Button';
import {PressableScale} from '../../components/PressableScale';
import type {RootStackParamList} from '../../navigation/types';
import {useTheme, useTitles} from '../../theme/useTheme';
import {signedOut} from '../auth/authSlice';
import {clearSession} from '../auth/tokenStorage';

export function ProfileScreen() {
  const theme = useTheme();
  const titles = useTitles();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const auth = useAppSelector(s => s.auth);
  const cfg = useAppSelector(s => s.config);
  const signedIn = auth.status === 'signedIn';

  const signOut = async () => {
    await clearSession();
    dispatch(baseApi.util.resetApiState());
    dispatch(signedOut());
  };

  return (
    <ScrollView style={{backgroundColor: theme.colors.background}} contentContainerStyle={[styles.body, {paddingTop: insets.top + 8}]}>
      <Text style={theme.type.title} accessibilityRole="header">
        {titles.profile}
      </Text>

      <View style={[styles.card, {backgroundColor: theme.colors.primary, borderRadius: theme.radius.lg}]}>
        <View style={[styles.avatar, {backgroundColor: theme.colors.accent}]}>
          {signedIn ? (
            <Text style={[theme.type.title, {color: theme.colors.onAccent}]}>{auth.username?.slice(0, 1).toUpperCase()}</Text>
          ) : (
            <User size={28} color={theme.colors.onAccent} />
          )}
        </View>
        <View style={styles.flex}>
          <Text style={[theme.type.heading, {color: theme.colors.onPrimary}]}>{signedIn ? auth.username : 'Browsing as guest'}</Text>
          <Text style={[theme.type.caption, {color: theme.colors.onPrimary, opacity: 0.85}]}>
            {signedIn ? (auth.role === 'ADMIN' ? 'Administrator' : 'Traveller') : 'Sign in to book and see your trips'}
          </Text>
        </View>
      </View>

      {!signedIn ? <Button label="Sign in or create account" onPress={() => nav.navigate('Login')} /> : null}

      <View style={[styles.group, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
        {auth.role === 'ADMIN' && signedIn ? (
          <>
            <Row icon={<Palette size={20} color={theme.colors.primary} />} title="Campaigns & themes" subtitle="Diwali, Christmas, anniversary… preview & publish" onPress={() => nav.navigate('Admin')} />
            <Row icon={<TicketPercent size={20} color={theme.colors.primary} />} title="Offers & discounts" subtitle="Festive, anniversary, seasonal & flash offers" onPress={() => nav.navigate('Discounts')} />
          </>
        ) : null}
        <Row icon={<TicketPercent size={20} color={theme.colors.primary} />} title="Offers for you" subtitle="Live coupons and sales" onPress={() => nav.navigate('Offers')} />
        <Row icon={<Settings2 size={20} color={theme.colors.primary} />} title="Developer" subtitle="API mode, failure simulation, config status" onPress={() => nav.navigate('Developer')} />
        <Row
          icon={<ShieldCheck size={20} color={theme.colors.primary} />}
          title="Active configuration"
          subtitle={`v${cfg.config.version} · ${cfg.config.themeName ?? cfg.config.activeThemeId} · ${cfg.source}${cfg.previewing ? ' (preview)' : ''}`}
        />
      </View>

      {signedIn ? <Button label="Sign out" variant="ghost" icon={<LogOut size={18} color={theme.colors.primary} />} onPress={signOut} /> : null}
      <Text style={[theme.type.caption, styles.center]}>GetAwayGuru · made in Hyderabad</Text>
    </ScrollView>
  );
}

function Row({icon, title, subtitle, onPress}: {icon: React.ReactNode; title: string; subtitle?: string; onPress?: () => void}) {
  const theme = useTheme();
  return (
    <PressableScale onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : 'text'} style={styles.row} scaleTo={0.99}>
      <View style={[styles.iconBox, {backgroundColor: theme.colors.primarySoft}]}>{icon}</View>
      <View style={styles.flex}>
        <Text style={theme.type.bodyStrong}>{title}</Text>
        {subtitle ? <Text style={theme.type.caption}>{subtitle}</Text> : null}
      </View>
      {onPress ? <ChevronRight size={20} color={theme.colors.textSecondary} /> : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  body: {padding: 16, gap: 16, paddingBottom: 40},
  card: {flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18},
  avatar: {width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center'},
  group: {borderWidth: StyleSheet.hairlineWidth, paddingVertical: 4},
  row: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 64},
  iconBox: {width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center'},
  center: {textAlign: 'center'},
});
