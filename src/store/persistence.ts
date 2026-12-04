import AsyncStorage from '@react-native-async-storage/async-storage';
import {loadSession} from '../features/auth/services/tokenStorage';
import {signedIn, signedOut} from '../features/auth/slices/authSlice';
import {wishlistRestored} from '../features/wishlist/slices/wishlistSlice';
import {settingsRestored, type SettingsState} from '../features/settings/slices/settingsSlice';
import {clearSession} from '../features/auth/services/tokenStorage';
import {normalizeBaseUrl} from '../shared/utils/baseUrl';
import type {AppDispatch, RootState, store as Store} from '.';

/** Only non-sensitive state goes to AsyncStorage. Tokens use the Keychain (tokenStorage). */
const KEYS = {settings: 'gag.settings.v1', wishlist: 'gag.wishlist.v1'} as const;
type Persisted = {settings: SettingsState; wishlist: RootState['wishlist']};

const read = async <K extends keyof Persisted>(key: K): Promise<Persisted[K] | null> => {
  try {
    const raw = await AsyncStorage.getItem(KEYS[key]);
    return raw ? (JSON.parse(raw) as Persisted[K]) : null;
  } catch {
    return null;
  }
};

export async function restorePersisted(dispatch: AppDispatch, getState: () => RootState) {
  const [settings, wishlist, session] = await Promise.all([read('settings'), read('wishlist'), loadSession()]);
  if (settings) dispatch(settingsRestored(settings));
  if (wishlist?.items && wishlist.recent) dispatch(wishlistRestored(wishlist));
  // A saved session only counts for the server that issued it (the address can change in Developer settings).
  if (session && session.baseUrl === normalizeBaseUrl(getState().settings.baseUrl)) {
    dispatch(signedIn(session));
  } else {
    if (session) await clearSession();
    dispatch(signedOut());
  }
}

export function startPersistence(s: typeof Store): () => void {
  let prev: Partial<Persisted> = {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  return s.subscribe(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const {settings, wishlist} = s.getState();
      if (settings !== prev.settings) AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings)).catch(() => undefined);
      if (wishlist !== prev.wishlist) AsyncStorage.setItem(KEYS.wishlist, JSON.stringify(wishlist)).catch(() => undefined);
      prev = {settings, wishlist};
    }, 400);
  });
}
