import type {BaseQueryApi, BaseQueryFn, FetchArgs, FetchBaseQueryError} from '@reduxjs/toolkit/query/react';
import {AUTH_ROUTES, ROUTES} from '../config/routes';
import {sessionExpired, tokensRefreshed, type StoredSession} from '../features/auth/slices/authSlice';
import {clearSession, saveSession} from '../features/auth/services/tokenStorage';
import type {AuthResponse} from '../features/auth/types/auth.types';
import {normalizeBaseUrl} from '../shared/utils/baseUrl';
import type {RootState} from '../store';
import {baseQuery} from './baseQuery';

/** Renew the access token this long before it expires, so requests rarely meet a 401 at all. */
const RENEW_SKEW_MS = 30_000;

type Outcome = 'renewed' | 'rejected' | 'unavailable';
type Args = string | FetchArgs;

const urlOf = (args: Args) => (typeof args === 'string' ? args : args.url);
const stateOf = (api: BaseQueryApi) => (api.getState() as RootState).auth;
const isRefreshShape = (d: unknown): d is AuthResponse =>
  !!d && typeof (d as AuthResponse).accessToken === 'string' && typeof (d as AuthResponse).refreshToken === 'string';

/** The refresh call that is running right now. Everyone who needs a new token waits for this one (single flight). */
let inFlight: Promise<Outcome> | null = null;

async function runRefresh(api: BaseQueryApi): Promise<Outcome> {
  const before = stateOf(api);
  if (before.status !== 'signedIn' || !before.refreshToken) return 'rejected';
  const sent = before.refreshToken;
  // Never send a refresh token to a server other than the one that issued it.
  if (before.baseUrl !== normalizeBaseUrl((api.getState() as RootState).settings.baseUrl)) return 'rejected';

  const res = await baseQuery({url: ROUTES.refresh, method: 'POST', body: {refreshToken: sent}}, api, {});
  if (res.error) {
    // The server said the token is not valid (rotated, revoked, expired): the session is over.
    // Network errors, timeouts and 5xx say nothing about the token, so the session is kept.
    return typeof res.error.status === 'number' && res.error.status >= 400 && res.error.status < 500 ? 'rejected' : 'unavailable';
  }
  if (!isRefreshShape(res.data)) return 'unavailable';
  if (res.data.sessionId !== before.sessionId) return 'rejected'; // a refresh must continue the same session

  const now = stateOf(api);
  if (now.status !== 'signedIn' || now.refreshToken !== sent) return 'unavailable'; // signed out (or in again) while waiting
  const next: StoredSession = {
    token: res.data.accessToken,
    refreshToken: res.data.refreshToken,
    sessionId: now.sessionId!,
    baseUrl: now.baseUrl!,
    username: res.data.username ?? now.username!,
    role: res.data.role ?? now.role!,
    expiresAt: Date.now() + res.data.expiresIn * 1000,
    refreshExpiresAt: Date.now() + res.data.refreshExpiresIn * 1000,
  };
  // Save before using it: the old refresh token is already spent, so losing the new one would sign the user out.
  try {
    await saveSession(next);
  } catch {
    // A Keychain hiccup must not fail the request: the tokens still work in memory for this run.
  }
  api.dispatch(tokensRefreshed(next));
  return 'renewed';
}

const renew = (api: BaseQueryApi): Promise<Outcome> => {
  if (!inFlight) {
    inFlight = runRefresh(api).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
};

const endSession = (api: BaseQueryApi) => {
  clearSession();
  api.dispatch(sessionExpired());
};

/**
 * Session policy on top of `baseQuery`:
 *  1. renew the access token ahead of expiry;
 *  2. on a 401, renew once and retry the original request once;
 *  3. only one renewal runs at a time, however many requests are waiting;
 *  4. the session ends only when the server rejects the refresh token, never because the network was down.
 */
export const baseQueryWithAuth: BaseQueryFn<Args, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  if (AUTH_ROUTES.includes(urlOf(args))) return baseQuery(args, api, extraOptions);

  const start = stateOf(api);
  if (start.status === 'signedIn' && start.expiresAt !== undefined && start.expiresAt - Date.now() < RENEW_SKEW_MS) {
    if ((await renew(api)) === 'rejected') {
      endSession(api);
      return {error: {status: 401, data: {detail: 'Your session has expired'}}};
    }
  }

  const tokenUsed = stateOf(api).token;
  const result = await baseQuery(args, api, extraOptions);
  if (result.error?.status !== 401 || stateOf(api).status !== 'signedIn') return result;

  // Another request may already have renewed the token while this one was in flight: then just retry with it.
  if (stateOf(api).token === tokenUsed) {
    const outcome = await renew(api);
    if (outcome === 'rejected') {
      endSession(api);
      return result;
    }
    if (outcome === 'unavailable') return result; // could not reach the server: keep the session, surface the 401
  }
  const retried = await baseQuery(args, api, extraOptions);
  if (retried.error?.status === 401 && stateOf(api).status === 'signedIn') endSession(api); // a fresh token was refused too
  return retried;
};
