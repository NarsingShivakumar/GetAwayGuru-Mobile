import {combineReducers} from '@reduxjs/toolkit';
import {baseApi} from '../api/baseApi';
import authReducer from '../features/auth/slices/authSlice';
import configReducer from '../features/remoteConfig/slices/configSlice';
import settingsReducer from '../features/settings/slices/settingsSlice';
import wishlistReducer from '../features/wishlist/slices/wishlistSlice';

/** Every slice in one place. Add a new slice here and nowhere else. */
export const rootReducer = combineReducers({
  config: configReducer,
  auth: authReducer,
  settings: settingsReducer,
  wishlist: wishlistReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export type RootReducerState = ReturnType<typeof rootReducer>;
