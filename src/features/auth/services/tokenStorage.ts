import * as Keychain from 'react-native-keychain';
import type {StoredSession} from '../slices/authSlice';

/** Tokens live in the Keychain / Android Keystore — never AsyncStorage. */
const SERVICE = 'in.getawayguru.session';

export type {StoredSession};

export async function saveSession(session: StoredSession): Promise<void> {
  await Keychain.setGenericPassword(session.username, JSON.stringify(session), {
    service: SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function loadSession(): Promise<StoredSession | null> {
  try {
    const creds = await Keychain.getGenericPassword({service: SERVICE});
    if (!creds) return null;
    const parsed = JSON.parse(creds.password) as StoredSession;
    // An expired access token is fine: the first request renews it. Without a live refresh token there is nothing to restore.
    if (!parsed.token || !parsed.refreshToken || !parsed.sessionId || !parsed.baseUrl || !(parsed.refreshExpiresAt > Date.now())) {
      await clearSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  try {
    await Keychain.resetGenericPassword({service: SERVICE});
  } catch {
    // nothing stored
  }
}
