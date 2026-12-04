import React, {useEffect, useState} from 'react';
import {Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useAdminDiscountsQuery} from '../../discounts/api/adminDiscountsApi';
import {useAdminThemesQuery, useCreateThemeMutation, useUpdateThemeMutation} from '../api/adminThemesApi';
import {errorMessage} from '../../../../api/apiError';
import type {ThemeInput} from '../types/admin.types';
import {BUNDLED_THEMES} from '../../../remoteConfig';
import {MOTIFS, type Motif, type RequiredColorKey} from '../../../remoteConfig';
import {isColor} from '../../../remoteConfig';
import {Button} from '../../../../shared/components/ui/Button';
import {Chip} from '../../../../shared/components/ui/Chip';
import {FestiveOverlay} from '../../../../shared/components/festive/FestiveOverlay';
import {festivePalette} from '../../../../shared/utils/festiveMeta';
import {AdminHeader} from '../../components/adminUi';
import {LoadingState} from '../../../../shared/components/feedback/StateViews';
import type {RootScreenProps} from '../../../../navigation/navigation.types';
import {buildTheme} from '../../../../theme/buildTheme';
import {useTheme} from '../../../../theme/useTheme';
import {contrastRatio} from '../../../../shared/utils/color';
import {ColorInput, Group, Input, WindowPicker} from '../../components/FormBits';

const MOTIF_LABEL: Record<Motif, string> = {
  none: 'None',
  fireworks: '🎆 Crackers',
  diya: '🪔 Diyas',
  sparkles: '✨ Sparkles',
  snowfall: '❄️ Snowfall',
  confetti: '🎉 Confetti',
  colours: '🌈 Holi colours',
  sun: '☀️ Sun',
  rain: '🌧️ Rain',
};
const EDITABLE_COLORS: {key: RequiredColorKey | 'surfaceAlt' | 'border' | 'onPrimary'; label: string}[] = [
  {key: 'primary', label: 'Primary'},
  {key: 'secondary', label: 'Secondary'},
  {key: 'accent', label: 'Accent (CTA)'},
  {key: 'onPrimary', label: 'Text on primary'},
  {key: 'background', label: 'Background'},
  {key: 'surface', label: 'Cards'},
  {key: 'surfaceAlt', label: 'Soft surface'},
  {key: 'textPrimary', label: 'Text'},
  {key: 'textSecondary', label: 'Secondary text'},
  {key: 'border', label: 'Borders'},
];

const fromPreset = (id: string): ThemeInput => {
  const t = BUNDLED_THEMES[id] ?? BUNDLED_THEMES.default;
  return {name: '', homeTitle: t.homeTitle, heroSubtitle: t.heroSubtitle ?? null, motif: t.motif, offerCode: null, tokens: t.tokens, startsAt: null, endsAt: null};
};

/** Create or edit a named theme (festivals, anniversaries, seasons). The server validates and stores it. */
export function ThemeEditorScreen({route, navigation}: RootScreenProps<'ThemeEditor'>) {
  const editingId = route.params?.id;
  const theme = useTheme();
  const {width} = useWindowDimensions();
  const themes = useAdminThemesQuery();
  const discounts = useAdminDiscountsQuery();
  const [create, createState] = useCreateThemeMutation();
  const [update, updateState] = useUpdateThemeMutation();
  const [id, setId] = useState('');
  const [form, setForm] = useState<ThemeInput>(fromPreset('festival'));
  const [loaded, setLoaded] = useState(!editingId);

  useEffect(() => {
    if (!editingId || loaded || !themes.data) return;
    const t = themes.data.find(x => x.id === editingId);
    if (t) {
      const {scheduledNow: _s, updatedBy: _u, updatedAt: _a, version: _v, id: _i, ...input} = t;
      setForm(input);
      setLoaded(true);
    }
  }, [editingId, loaded, themes.data]);

  if (!loaded) return <LoadingState label="Loading theme" />;

  const set = <K extends keyof ThemeInput>(k: K, v: ThemeInput[K]) => setForm(f => ({...f, [k]: v}));
  const setColor = (k: (typeof EDITABLE_COLORS)[number]['key'], v: string) => setForm(f => ({...f, tokens: {...f.tokens, [k]: v}}));
  const preview = buildTheme(form.tokens);
  const colorsValid = EDITABLE_COLORS.every(c => (c.key === 'surfaceAlt' || c.key === 'border' || c.key === 'onPrimary' ? !form.tokens[c.key] || isColor(form.tokens[c.key]) : isColor(form.tokens[c.key])));
  const textContrast = contrastRatio(form.tokens.textPrimary, form.tokens.background);
  const ctaContrast = contrastRatio(preview.colors.onPrimary, form.tokens.primary);
  const coupons = (discounts.data ?? []).filter(d => d.code);

  const save = async () => {
    if (!editingId && !/^[a-z0-9-]{2,40}$/.test(id)) {
      Alert.alert('Theme id', 'Use 2–40 lowercase letters, digits or dashes (e.g. diwali-2027).');
      return;
    }
    if (!form.name.trim() || !form.homeTitle.trim()) {
      Alert.alert('Missing details', 'Theme name and home title are required.');
      return;
    }
    if (!colorsValid) {
      Alert.alert('Colours', 'Fix the highlighted colours (#RRGGBB).');
      return;
    }
    try {
      if (editingId) await update({id: editingId, body: form}).unwrap();
      else await create({...form, id}).unwrap();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Could not save theme', errorMessage(e));
    }
  };

  const previewH = 220;
  return (
    <KeyboardAvoidingView style={[styles.flex, {backgroundColor: theme.colors.background}]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AdminHeader title={editingId ? 'Edit theme' : 'New theme'} subtitle={editingId ?? 'Festival, anniversary or seasonal look'} back />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* Live preview with the selected festive effect */}
        <View style={[styles.preview, {backgroundColor: form.tokens.background, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
          <View style={[styles.previewHero, {height: previewH}]}>
            <LinearGradient colors={[form.tokens.primary, form.tokens.secondary]} start={{x: 0, y: 0}} end={{x: 1, y: 1}} style={StyleSheet.absoluteFill} />
            <FestiveOverlay motif={form.motif} width={width - 32} height={previewH} palette={festivePalette(form.motif, preview.colors)} />
            <View style={styles.previewText}>
              <Text style={[styles.previewTitle, {color: preview.colors.onPrimary}]} numberOfLines={2}>
                {form.homeTitle || 'Home title'}
              </Text>
              {form.heroSubtitle ? (
                <Text style={{color: preview.colors.onPrimary, opacity: 0.9}} numberOfLines={2}>
                  {form.heroSubtitle}
                </Text>
              ) : null}
              <View style={[styles.previewCta, {backgroundColor: form.tokens.accent}]}>
                <Text style={{color: preview.colors.onAccent, fontWeight: '800'}}>Explore trips</Text>
              </View>
            </View>
          </View>
          <View style={[styles.previewCard, {backgroundColor: form.tokens.surface, borderColor: preview.colors.border}]}>
            <Text style={{color: form.tokens.textPrimary, fontWeight: '800'}}>Goa Beach Escape</Text>
            <Text style={{color: form.tokens.textSecondary}}>Sample card text · ₹11,999 / person</Text>
          </View>
        </View>
        {textContrast < 4.5 || ctaContrast < 3 ? (
          <Text style={[theme.type.caption, {color: theme.colors.error}]}>
            Readability: text contrast {textContrast.toFixed(1)}:1 (needs 4.5), button contrast {ctaContrast.toFixed(1)}:1 (needs 3).
          </Text>
        ) : null}

        {!editingId ? (
          <Group title="Start from" hint="Copies colours, title and effect — then make it yours">
            <View style={styles.wrap}>
              {Object.entries(BUNDLED_THEMES).map(([key, t]) => (
                <Chip key={key} label={t.name.split('·')[0].trim()} onPress={() => setForm(f => ({...fromPreset(key), name: f.name}))} />
              ))}
            </View>
          </Group>
        ) : null}

        <Group title="Name & copy">
          {!editingId ? <Input label="Theme id (permanent)" value={id} onChangeText={t => setId(t.toLowerCase())} autoCapitalize="none" placeholder="diwali-2027" /> : null}
          <Input label="Theme name (shown to admins & in the app)" value={form.name} onChangeText={t => set('name', t)} maxLength={60} placeholder="Diwali · Festival of Lights" />
          <Input label="Home title" value={form.homeTitle} onChangeText={t => set('homeTitle', t)} maxLength={60} />
          <Input label="Hero subtitle" value={form.heroSubtitle ?? ''} onChangeText={t => set('heroSubtitle', t || null)} maxLength={120} />
        </Group>

        <Group title="Festive effect" hint="Animation shown on the home hero and once when the theme goes live">
          <View style={styles.wrap}>
            {MOTIFS.map(m => (
              <Chip key={m} label={MOTIF_LABEL[m]} selected={form.motif === m} onPress={() => set('motif', m)} />
            ))}
          </View>
        </Group>

        <Group title="Promoted offer" hint="Shown in the home offer strip while this theme is live">
          <View style={styles.wrap}>
            <Chip label="None" selected={!form.offerCode} onPress={() => set('offerCode', null)} />
            {coupons.map(d => (
              <Chip key={d.id} label={`${d.code} · ${d.name}`} selected={form.offerCode === d.code} onPress={() => set('offerCode', d.code)} />
            ))}
          </View>
        </Group>

        <Group title="Colours">
          <View style={styles.wrap}>
            <Chip label="Light" selected={form.tokens.mode !== 'dark'} onPress={() => setForm(f => ({...f, tokens: {...f.tokens, mode: 'light'}}))} />
            <Chip label="Dark" selected={form.tokens.mode === 'dark'} onPress={() => setForm(f => ({...f, tokens: {...f.tokens, mode: 'dark'}}))} />
          </View>
          {EDITABLE_COLORS.map(c => (
            <ColorInput key={c.key} label={c.label} value={form.tokens[c.key] ?? ''} onChange={v => setColor(c.key, v)} />
          ))}
        </Group>

        <Group title="Campaign window" hint="e.g. Diwali week or your anniversary sale — the server switches themes automatically">
          <WindowPicker startsAt={form.startsAt} endsAt={form.endsAt} onChange={w => setForm(f => ({...f, ...w}))} />
        </Group>

        <Button label={editingId ? 'Save theme' : 'Create theme'} onPress={save} loading={createState.isLoading || updateState.isLoading} />
        <Text style={theme.type.caption}>Saving doesn’t change the live app. Select the theme on the Campaigns screen and publish, or let its window activate it.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  body: {padding: 16, gap: 14, paddingBottom: 48},
  wrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  preview: {overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth},
  previewHero: {justifyContent: 'flex-end', overflow: 'hidden'},
  previewText: {padding: 16, gap: 6},
  previewTitle: {fontSize: 24, fontWeight: '900'},
  previewCta: {alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, marginTop: 4},
  previewCard: {margin: 12, padding: 12, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, gap: 2},
});
