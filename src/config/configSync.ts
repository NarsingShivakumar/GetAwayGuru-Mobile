import AsyncStorage from '@react-native-async-storage/async-storage';
import {useEffect} from 'react';
import {AppState} from 'react-native';
import {requestRaw} from '../api/http';
import {httpContextFrom} from '../api/baseApi';
import type {AppDispatch, RootState} from '../app/store';
import {useAppDispatch, useAppSelector} from '../app/store';
import {configApplied, configRejected, configUnchanged, syncStarted} from './configSlice';
import {DEFAULT_CONFIG} from './defaultConfig';
import {ROUTES} from './env';
import {shouldApply, validateConfig} from './validateConfig';

const CACHE_KEY = 'gag.mobileConfig.v1';
/** Cache is keyed by backend URL so switching servers never shows another server's config. */
type Cached = {baseUrl: string; etag?: string | null; config: unknown};

/** Restore the last *valid* config for the current API mode (offline start). */
export const restoreCachedConfig = () => async (dispatch: AppDispatch, getState: () => RootState) => {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const cached = JSON.parse(raw) as Cached;
    if (cached.baseUrl !== getState().settings.baseUrl) return;
    const result = validateConfig(cached.config);
    if (result.ok && shouldApply(getState().config.config, result.config)) {
      dispatch(configApplied({config: result.config, source: 'cache', etag: cached.etag ?? null}));
    }
  } catch {
    // corrupted cache → keep bundled default
  }
};

let inFlight: Promise<void> | null = null;

/** Fetch → validate → apply atomically. Keeps the last good config on any failure. */
export const syncConfig = () => (dispatch: AppDispatch, getState: () => RootState): Promise<void> => {
  if (getState().config.previewing) return Promise.resolve();
  if (inFlight) return inFlight;
  inFlight = (async () => {
    dispatch(syncStarted());
    const state = getState();
    const etag = state.config.source === 'bundled' ? undefined : state.config.etag ?? undefined;
    const res = await requestRaw(
      {url: ROUTES.config, params: {locale: 'en'}, headers: etag ? {'If-None-Match': etag} : undefined},
      httpContextFrom(state),
    );
    if (res.status === 304) {
      dispatch(configUnchanged());
      return;
    }
    if (res.status !== 200) {
      dispatch(configRejected(res.status === 0 ? 'offline' : `HTTP ${res.status}`));
      return;
    }
    const result = validateConfig(res.data);
    if (!result.ok) {
      dispatch(configRejected(`invalid config: ${result.error}`));
      return;
    }
    if (result.warnings.length && __DEV__) console.warn('[config]', result.warnings.join('; '));
    if (!shouldApply(getState().config.config, result.config)) {
      dispatch(configUnchanged());
      return;
    }
    dispatch(configApplied({config: result.config, source: 'network', etag: res.etag ?? null}));
    const cached: Cached = {baseUrl: getState().settings.baseUrl, etag: res.etag ?? null, config: result.config};
    AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cached)).catch(() => undefined);
  })().finally(() => {
    inFlight = null;
  });
  return inFlight;
};

/** Called when the backend URL changes: start clean from the bundled config. */
export const resetConfig = () => async (dispatch: AppDispatch) => {
  await AsyncStorage.removeItem(CACHE_KEY).catch(() => undefined);
  dispatch(configApplied({config: DEFAULT_CONFIG, source: 'bundled', etag: null}));
  await dispatch(syncConfig());
};

/** Mount once at the root: cache → network, then refresh whenever the app returns to foreground. */
export function useConfigSync(ready: boolean) {
  const dispatch = useAppDispatch();
  const baseUrl = useAppSelector(s => s.settings.baseUrl);
  useEffect(() => {
    if (!ready) return;
    (async () => {
      await dispatch(restoreCachedConfig());
      await dispatch(syncConfig());
    })();
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active') dispatch(syncConfig());
    });
    return () => sub.remove();
  }, [dispatch, ready, baseUrl]);
}
