import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {AuthResponse} from '../../api/types';

export type AuthState = {
  status: 'restoring' | 'guest' | 'signedIn';
  token?: string;
  username?: string;
  role?: AuthResponse['role'];
  expiresAt?: number;
  sessionExpired: boolean;
};

/** What we persist in the Keychain: the signed-in subset of AuthState, all required. */
export type StoredSession = Required<Pick<AuthState, 'token' | 'username' | 'role' | 'expiresAt'>>;

const initialState: AuthState = {status: 'restoring', sessionExpired: false};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn(_state, action: PayloadAction<StoredSession>) {
      return {status: 'signedIn', ...action.payload, sessionExpired: false};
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

export const {signedIn, signedOut, sessionExpired, dismissSessionExpired} = authSlice.actions;
export default authSlice.reducer;
