import React, {useEffect, useMemo, useState} from 'react';
import {Alert, ScrollView, StyleSheet, Switch, Text, View} from 'react-native';
import {ArrowDown, ArrowUp, CalendarClock, Check, Eye, EyeOff, History, Pencil, Plus, Send, TicketPercent} from 'lucide-react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../../../../navigation/navigation.types';
import {formatDay, toIso} from '../../../../shared/utils/dates';
import {useAdminDraftQuery, usePublicationsQuery, usePublishMutation, useRollbackMutation, useRunScheduleMutation, useSaveDraftMutation} from '../api/campaignsApi';
import {useAdminThemesQuery} from '../../themes/api/adminThemesApi';
import {errorMessage} from '../../../../api/apiError';
import type {AdminTheme} from '../../themes/types/admin.types';
import {useAppDispatch, useAppSelector} from '../../../../store/hooks';
import {previewEnded, previewStarted} from '../../../remoteConfig';
import {syncConfig} from '../../../remoteConfig';
import {FEATURE_KEYS, type DraftConfigInput, type FeatureFlags, type HomeSection, type MobileConfig} from '../../../remoteConfig';
import {validateConfig} from '../../../remoteConfig';
import {Button} from '../../../../shared/components/ui/Button';
import {PressableScale} from '../../../../shared/components/ui/PressableScale';
import {AdminHeader} from '../../components/adminUi';
import {ErrorState, LoadingState} from '../../../../shared/components/feedback/StateViews';
import {TextField} from '../../../../shared/components/ui/TextField';
import {useTheme} from '../../../../theme/useTheme';

type SectionDraft = Pick<HomeSection, 'id' | 'type' | 'title' | 'enabled'>;
const MOTIF_EMOJI: Record<string, string> = {fireworks: '🎆', diya: '🪔', sparkles: '✨', snowfall: '❄️', confetti: '🎉', colours: '🌈', sun: '☀️', rain: '🌧️'};

/** Admin campaign console: edit → preview locally → validate → publish atomically on the server. */
export function CampaignsScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const live = useAppSelector(s => s.config);
  const themes = useAdminThemesQuery();
  const draft = useAdminDraftQuery();
  const [saveDraft, saveState] = useSaveDraftMutation();
  const [publish, publishState] = usePublishMutation();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const history = usePublicationsQuery();
  const [rollback, rollbackState] = useRollbackMutation();
  const [runSchedule, scheduleState] = useRunScheduleMutation();

  const [themeId, setThemeId] = useState<AdminTheme['id']>();
  const [homeTitle, setHomeTitle] = useState('');
  const [flags, setFlags] = useState<FeatureFlags>();
  const [sections, setSections] = useState<SectionDraft[]>([]);

  useEffect(() => {
    if (!draft.data || themeId) return;
    setThemeId(draft.data.activeThemeId);
    setHomeTitle(draft.data.titles.home);
    setFlags(draft.data.flags);
    setSections(draft.data.sections.map(({id, type, title, enabled}) => ({id, type, title, enabled})));
  }, [draft.data, themeId]);

  const selectedTheme = themes.data?.find(t => t.id === themeId);

  const input: DraftConfigInput = useMemo(
    () => ({
      activeThemeId: themeId,
      titles: {home: homeTitle.trim()},
      flags,
      sections: sections.map((s, i) => ({id: s.id, enabled: s.enabled, order: i + 1})),
    }),
    [themeId, homeTitle, flags, sections],
  );

  /** Build the exact config the app would receive, then run it through the same validator. */
  const candidate = (): MobileConfig | null => {
    if (!draft.data || !selectedTheme || !flags) return null;
    const order = new Map(sections.map((s, i) => [s.id, {i, enabled: s.enabled}]));
    const raw: MobileConfig = {
      ...draft.data,
      version: live.config.version, // preview never bumps the version
      activeThemeId: selectedTheme.id,
      themeName: selectedTheme.name,
      motif: selectedTheme.motif,
      theme: selectedTheme.tokens,
      flags,
      titles: {...draft.data.titles, home: homeTitle.trim() || draft.data.titles.home},
      sections: draft.data.sections.map(s => ({
        ...s,
        order: order.get(s.id)?.i ?? s.order,
        enabled: order.get(s.id)?.enabled ?? s.enabled,
        title: s.type === 'hero_banner' && homeTitle.trim() ? homeTitle.trim() : s.title,
      })),
    };
    const result = validateConfig(raw);
    if (!result.ok) {
      Alert.alert('Invalid configuration', result.error);
      return null;
    }
    return result.config;
  };

  const preview = () => {
    const c = candidate();
    if (c) dispatch(previewStarted(c));
  };

  const doPublish = async () => {
    if (!candidate()) return;
    try {
      await saveDraft(input).unwrap();
      const published = await publish().unwrap();
      dispatch(previewEnded());
      await dispatch(syncConfig());
      Alert.alert('Published', `Version ${published.version} is live. Open apps update on next refresh or foreground.`);
    } catch (e) {
      Alert.alert('Publish failed', errorMessage(e));
    }
  };

  const move = (index: number, delta: -1 | 1) =>
    setSections(list => {
      const next = [...list];
      const target = index + delta;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  if (themes.isLoading || draft.isLoading) return <LoadingState label="Loading campaign" />;
  if (themes.isError || draft.isError) {
    return (
      <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
        <AdminHeader title="Campaigns" back />
        <ErrorState message={errorMessage(themes.error ?? draft.error)} onRetry={() => {
            themes.refetch();
            draft.refetch();
          }} />
      </View>
    );
  }

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <AdminHeader title="Campaigns" subtitle={`Live: v${live.config.version} · ${live.config.activeThemeId}${live.previewing ? ' · previewing' : ''}`} back />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.headRow}>
          <Text style={[theme.type.heading, styles.flex]}>Theme</Text>
          <Button label="New theme" variant="secondary" icon={<Plus size={16} color={theme.colors.primary} />} onPress={() => nav.navigate('ThemeEditor')} />
        </View>
        <View style={styles.themes}>
          {(themes.data ?? []).map(t => {
            const selected = t.id === themeId;
            return (
              <PressableScale
                key={t.id}
                onPress={() => {
                  setThemeId(t.id);
                  if (t.homeTitle) setHomeTitle(t.homeTitle);
                }}
                accessibilityRole="radio"
                accessibilityState={{selected}}
                accessibilityLabel={t.name}
                style={[styles.themeCard, {backgroundColor: t.tokens.background, borderColor: selected ? theme.colors.primary : theme.colors.border, borderWidth: selected ? 2.5 : 1, borderRadius: theme.radius.md}]}>
                <View style={styles.swatches}>
                  {[t.tokens.primary, t.tokens.secondary, t.tokens.accent].map(c => (
                    <View key={c} style={[styles.swatch, {backgroundColor: c}]} />
                  ))}
                </View>
                <Text style={[theme.type.label, {color: t.tokens.textPrimary}]} numberOfLines={2}>
                  {MOTIF_EMOJI[t.motif] ? `${MOTIF_EMOJI[t.motif]} ` : ''}
                  {t.name}
                </Text>
                {t.scheduledNow ? (
                  <Text style={[theme.type.caption, {color: t.tokens.primary, fontWeight: '800'}]}>Campaign window open</Text>
                ) : t.startsAt ? (
                  <View style={styles.rowSmall}>
                    <CalendarClock size={12} color={t.tokens.textSecondary} />
                    <Text style={[theme.type.caption, {color: t.tokens.textSecondary}]}>{formatDay(toIso(new Date(t.startsAt)))}</Text>
                  </View>
                ) : null}
                <PressableScale onPress={() => nav.navigate('ThemeEditor', {id: t.id})} style={styles.edit} accessibilityRole="button" accessibilityLabel={`Edit ${t.name}`}>
                  <Pencil size={14} color={t.tokens.textPrimary} />
                </PressableScale>
                {selected ? (
                  <View style={[styles.check, {backgroundColor: theme.colors.primary}]}>
                    <Check size={12} color={theme.colors.onPrimary} />
                  </View>
                ) : null}
              </PressableScale>
            );
          })}
        </View>

        <TextField label="Home title" value={homeTitle} onChangeText={setHomeTitle} maxLength={60} />

        <Text style={theme.type.heading}>Feature flags</Text>
        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg}]}>
          {flags
            ? FEATURE_KEYS.map(k => (
                <View key={k} style={styles.switchRow}>
                  <Text style={[theme.type.bodyStrong, styles.flex]}>{k}</Text>
                  <Switch
                    value={flags[k]}
                    onValueChange={v => setFlags(f => f && {...f, [k]: v})}
                    accessibilityLabel={`Feature ${k}`}
                    trackColor={{true: theme.colors.primary, false: theme.colors.border}}
                  />
                </View>
              ))
            : null}
        </View>

        <Text style={theme.type.heading}>Home sections (order & visibility)</Text>
        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg}]}>
          {sections.map((s, i) => (
            <View key={s.id} style={styles.sectionRow}>
              <View style={styles.flex}>
                <Text style={theme.type.bodyStrong} numberOfLines={1}>
                  {s.title || s.type}
                </Text>
                <Text style={theme.type.caption}>{s.type}</Text>
              </View>
              <PressableScale onPress={() => move(i, -1)} style={styles.iconBtn} accessibilityLabel={`Move ${s.type} up`} disabled={i === 0}>
                <ArrowUp size={18} color={i === 0 ? theme.colors.border : theme.colors.textPrimary} />
              </PressableScale>
              <PressableScale onPress={() => move(i, 1)} style={styles.iconBtn} accessibilityLabel={`Move ${s.type} down`} disabled={i === sections.length - 1}>
                <ArrowDown size={18} color={i === sections.length - 1 ? theme.colors.border : theme.colors.textPrimary} />
              </PressableScale>
              <PressableScale
                onPress={() => setSections(list => list.map(x => (x.id === s.id ? {...x, enabled: !x.enabled} : x)))}
                style={styles.iconBtn}
                accessibilityLabel={`${s.enabled ? 'Hide' : 'Show'} ${s.type}`}>
                {s.enabled ? <Eye size={18} color={theme.colors.primary} /> : <EyeOff size={18} color={theme.colors.textSecondary} />}
              </PressableScale>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          {live.previewing ? (
            <Button label="Exit preview" variant="ghost" onPress={() => dispatch(previewEnded())} style={styles.flex} />
          ) : (
            <Button label="Preview" variant="secondary" icon={<Eye size={18} color={theme.colors.primary} />} onPress={preview} style={styles.flex} />
          )}
          <Button label="Publish" icon={<Send size={18} color={theme.colors.onPrimary} />} loading={saveState.isLoading || publishState.isLoading} onPress={doPublish} style={styles.flex} />
        </View>
        <Button label="Manage offers & discounts" variant="ghost" icon={<TicketPercent size={18} color={theme.colors.primary} />} onPress={() => nav.navigate('Discounts')} />

        <View style={styles.headRow}>
          <History size={18} color={theme.colors.textPrimary} />
          <Text style={[theme.type.heading, styles.flex]}>Published versions</Text>
          <Button
            label="Run scheduler"
            variant="ghost"
            loading={scheduleState.isLoading}
            onPress={async () => {
              try {
                const r = await runSchedule().unwrap();
                await dispatch(syncConfig());
                Alert.alert('Campaign scheduler', r ? `Published v${r.version} (${r.themeName ?? r.activeThemeId}).` : 'Nothing was due.');
              } catch (e) {
                Alert.alert('Scheduler failed', errorMessage(e));
              }
            }}
          />
        </View>
        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg}]}>
          {(history.data ?? []).map(p => (
            <View key={p.version} style={styles.sectionRow}>
              <View style={styles.flex}>
                <Text style={theme.type.bodyStrong}>
                  v{p.version} · {p.themeName ?? p.themeId} {p.active ? '· LIVE' : ''}
                </Text>
                <Text style={theme.type.caption}>
                  {p.publishedBy} · {new Date(p.publishedAt).toLocaleString()}
                </Text>
              </View>
              {!p.active ? (
                <Button
                  label="Roll back"
                  variant="ghost"
                  loading={rollbackState.isLoading && rollbackState.originalArgs === p.version}
                  onPress={() =>
                    Alert.alert(`Roll back to v${p.version}?`, 'It is republished as a new version.', [
                      {text: 'Cancel', style: 'cancel'},
                      {
                        text: 'Roll back',
                        onPress: async () => {
                          try {
                            await rollback(p.version).unwrap();
                            setThemeId(undefined); // reload the draft from the server
                            await dispatch(syncConfig());
                          } catch (e) {
                            Alert.alert('Rollback failed', errorMessage(e));
                          }
                        },
                      },
                    ])
                  }
                />
              ) : null}
            </View>
          ))}
        </View>
        <Text style={theme.type.caption}>
          Preview renders locally only. Publishing saves a draft, then the server validates and swaps the active publication in one transaction.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  body: {padding: 16, gap: 14, paddingBottom: 48},
  themes: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  headRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  rowSmall: {flexDirection: 'row', alignItems: 'center', gap: 4},
  edit: {position: 'absolute', bottom: 6, right: 6, width: 36, height: 36, alignItems: 'center', justifyContent: 'center'},
  themeCard: {width: '48%', padding: 12, gap: 10, minHeight: 92},
  swatches: {flexDirection: 'row', gap: 6},
  swatch: {width: 22, height: 22, borderRadius: 11},
  check: {position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center'},
  card: {padding: 8, borderWidth: StyleSheet.hairlineWidth},
  switchRow: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, minHeight: 48},
  sectionRow: {flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, minHeight: 56},
  iconBtn: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  actions: {flexDirection: 'row', gap: 10},
});
