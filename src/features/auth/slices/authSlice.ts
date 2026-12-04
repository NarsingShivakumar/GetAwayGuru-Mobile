import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {AuthResponse} from '../types/auth.types';

export type AuthState = {
  status: 'restoring' | 'guest' | 'signedIn';
  token?: string;
  refreshToken?: string;
  /** Unique per login; a refresh must return the same id. */
  sessionId?: string;
  /** The server that issued this session: the tokens are never sent anywhere else. */
  baseUrl?: string;
  username?: string;
  role?: AuthResponse['role'];
  expiresAt?: number;
  refreshExpiresAt?: number;
  sessionExpired: boolean;
};

/** What we persist in the Keychain: the signed-in subset of AuthState, all required. */
export type StoredSession = Required<Pick<AuthState, 'token' | 'refreshToken' | 'sessionId' | 'baseUrl' | 'username' | 'role' | 'expiresAt' | 'refreshExpiresAt'>>;

const initialState: AuthState = {status: 'restoring', sessionExpired: false};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn(_state, action: PayloadAction<StoredSession>) {
      return {status: 'signedIn', ...action.payload, sessionExpired: false};
    },
    /** A refresh succeeded: swap in the new token pair, keep the user. */
    tokensRefreshed(state, action: PayloadAction<Pick<StoredSession, 'token' | 'refreshToken' | 'expiresAt' | 'refreshExpiresAt'>>) {
      if (state.status === 'signedIn') Object.assign(state, action.payload);
    },
    signedOut() {
      return {status: 'guest', sessionExpired: false} as AuthState;
    },
    sessionExpired() {
      return {status: 'guest', sessionExpired: true} as AuthState;
    },
    dismissSessionExpired(state) {
      state.sessionExpired = false;
    },
  },
});

export const {signedIn, tokensRefreshed, signedOut, sessionExpired, dismissSessionExpired} = authSlice.actions;
export default authSlice.reducer;
