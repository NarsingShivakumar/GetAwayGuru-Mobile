import {createListenerMiddleware, isAnyOf} from '@reduxjs/toolkit';
import {baseApi} from '../api/baseApi';
import {sessionExpired, signedOut} from '../features/auth/slices/authSlice';
import {clearSession} from '../features/auth/services/tokenStorage';
import {setBaseUrl} from '../features/settings/slices/settingsSlice';
import {normalizeBaseUrl} from '../shared/utils/baseUrl';
import type {RootState} from '.';

/** Cross-slice rules that must hold however a session ends. */
export const listeners = createListenerMiddleware();

// 1. A session that ends (sign-out or expiry) must not leave its data behind for the next person on this device.
listeners.startListening({
  matcher: isAnyOf(sessionExpired, signedOut),
  effect: (_action, api) => {
    api.dispatch(baseApi.util.resetApiState());
  },
});

// 2. A session belongs to the server that issued it. Pointing the app at another server ends it and drops the cache.
listeners.startListening({
  actionCreator: setBaseUrl,
  effect: (_action, api) => {
    const state = api.getState() as RootState;
    api.dispatch(baseApi.util.resetApiState());
    if (state.auth.status === 'signedIn' && state.auth.baseUrl !== normalizeBaseUrl(state.settings.baseUrl)) {
      clearSession();
      api.dispatch(signedOut());
    }
  },
});
