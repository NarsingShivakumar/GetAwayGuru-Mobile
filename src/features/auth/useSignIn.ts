import {useCallback} from 'react';
import type {AuthResponse} from '../../api/types';
import {useAppDispatch} from '../../app/store';
import {baseApi} from '../../api/baseApi';
import {signedIn, type StoredSession} from './authSlice';
import {saveSession} from './tokenStorage';

/** Persist the token securely, then update state. */
export function useCompleteSignIn() {
  const dispatch = useAppDispatch();
  return useCallback(
    async (auth: AuthResponse) => {
      const session: StoredSession = {
        token: auth.accessToken,
        username: auth.username,
        role: auth.role,
        expiresAt: Date.now() + auth.expiresIn * 1000,
      };
      await saveSession(session);
      dispatch(baseApi.util.resetApiState()); // never show another user's cached trips
      dispatch(signedIn(session));
    },
    [dispatch],
  );
}
