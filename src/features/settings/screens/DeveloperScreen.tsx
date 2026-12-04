import React, {useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {setBaseUrl} from '../slices/settingsSlice';
import {resetConfig} from '../../remoteConfig';
import {validateConfig} from '../../remoteConfig';
import {Button} from '../../../shared/components/ui/Button';
import {ScreenHeader} from '../../../shared/components/layout/ScreenHeader';
import {TextField} from '../../../shared/components/ui/TextField';
import {baseApi} from '../../../api/baseApi';
import {useTheme} from '../../../theme/useTheme';
import {signedOut} from '../../auth';
import {clearSession} from '../../auth';

/**
 * Integration tools: backend URL and config status. Forced success/failure is configured on the
 * backend (SIMULATE_BOOKING=none|conflict|payment-failed|server-error), not here.
 */
export function DeveloperScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const settings = useAppSelector(s => s.settings);
  const cfg = useAppSelector(s => s.config);
  const [url, setUrl] = useState(settings.baseUrl);

  const saveUrl = async () => {
    const next = url.trim().replace(/\/$/, '');
    if (!/^https?:\/\/[^\s]+$/i.test(next)) {
      Alert.alert('Invalid URL', 'Use http(s)://host:port');
      return;
    }
    if (next === settings.baseUrl) return;
    // Tokens from one backend are meaningless on another.
    await clearSession();
    dispatch(signedOut());
    dispatch(setBaseUrl(next));
    dispatch(baseApi.util.resetApiState());
    await dispatch(resetConfig());
  };

  const tryMalformed = () => {
    const bad = {...cfg.config, schemaVersion: 99, theme: {...cfg.config.theme, primary: 'url(evil)'}}; // deliberately malformed
    const result = validateConfig(bad);
    Alert.alert('Malformed config test', result.ok ? 'Unexpectedly accepted!' : `Rejected: ${result.error}\n\nThe last good theme stays active.`);
  };

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <ScreenHeader title="Developer" subtitle="Backend connection & config status" back />
      <ScrollView contentContainerStyle={styles.body}>
        <TextField label="Backend base URL" value={url} onChangeText={setUrl} autoCapitalize="none" keyboardType="url" />
        <Button label="Save URL & reload config" variant="secondary" onPress={saveUrl} />

        <View style={[styles.card, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
          <Text style={theme.type.bodyStrong}>Configuration</Text>
          <Text style={theme.type.caption}>
            Version {cfg.config.version} · schema {cfg.config.schemaVersion} · source {cfg.source}
          </Text>
          <Text style={theme.type.caption}>
            Theme {cfg.config.themeName ?? cfg.config.activeThemeId} · motif {cfg.config.motif}
          </Text>
          <Text style={theme.type.caption}>ETag {cfg.etag ?? '—'} · last error {cfg.lastError ?? 'none'}</Text>
          <Text style={theme.type.caption}>Last sync {cfg.lastSyncedAt ? new Date(cfg.lastSyncedAt).toLocaleTimeString() : 'never'}</Text>
        </View>

        <View style={[styles.card, {backgroundColor: theme.colors.accentSoft, borderRadius: theme.radius.lg}]}>
          <Text style={theme.type.bodyStrong}>Forcing failures</Text>
          <Text style={theme.type.caption}>
            Set SIMULATE_BOOKING on the backend: conflict (409 sold out), payment-failed, or server-error (503). The app shows exactly what the server returns.
          </Text>
        </View>
        <Button label="Validate a malformed config" variant="ghost" onPress={tryMalformed} />
        <Button label="Clear config cache & refetch" variant="ghost" onPress={() => dispatch(resetConfig())} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  body: {padding: 16, gap: 14, paddingBottom: 40},
  card: {padding: 14, gap: 4, borderWidth: StyleSheet.hairlineWidth},
});
