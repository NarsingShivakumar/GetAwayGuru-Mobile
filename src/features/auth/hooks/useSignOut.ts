import {useCallback} from 'react';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {baseApi} from '../../../api/baseApi';
import {useLogoutMutation} from '../api/authApi';
import {signedOut} from '../slices/authSlice';
import {clearSession} from '../services/tokenStorage';

/** How long sign-out waits for the server before finishing locally. */
const SERVER_WAIT_MS = 2_000;

/** Ends the session on the server (so its tokens stop working everywhere), then clears it on the device. */
export function useSignOut() {
  const dispatch = useAppDispatch();
  const refreshToken = useAppSelector(s => s.auth.refreshToken);
  const [logout] = useLogoutMutation();
  return useCallback(async () => {
    if (refreshToken) {
      // Best effort: being offline must never keep someone signed in on their own phone.
      await Promise.race([logout({refreshToken}).unwrap().catch(() => undefined), new Promise(r => setTimeout(r, SERVER_WAIT_MS))]);
    }
    await clearSession();
    dispatch(baseApi.util.resetApiState());
    dispatch(signedOut());
  }, [dispatch, logout, refreshToken]);
}
