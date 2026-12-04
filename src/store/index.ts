import {configureStore} from '@reduxjs/toolkit';
import {baseApi} from '../api/baseApi';
import {rootReducer} from './rootReducer';
import {listeners} from './listeners';

export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefault => getDefault().prepend(listeners.middleware).concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
