import {useCallback} from 'react';
import type {AuthResponse} from '../types/auth.types';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {normalizeBaseUrl} from '../../../shared/utils/baseUrl';
import {baseApi} from '../../../api/baseApi';
import {signedIn, type StoredSession} from '../slices/authSlice';
import {saveSession} from '../services/tokenStorage';

/** Persist the token securely, then update state. */
export function useCompleteSignIn() {
  const dispatch = useAppDispatch();
  const baseUrl = useAppSelector(st => st.settings.baseUrl);
  return useCallback(
    async (auth: AuthResponse) => {
      const session: StoredSession = {
        token: auth.accessToken,
        refreshToken: auth.refreshToken,
        sessionId: auth.sessionId,
        baseUrl: normalizeBaseUrl(baseUrl),
        username: auth.username,
        role: auth.role,
        expiresAt: Date.now() + auth.expiresIn * 1000,
        refreshExpiresAt: Date.now() + auth.refreshExpiresIn * 1000,
      };
      await saveSession(session);
      dispatch(baseApi.util.resetApiState()); // never show another user's cached trips
      dispatch(signedIn(session));
    },
    [dispatch, baseUrl],
  );
}
