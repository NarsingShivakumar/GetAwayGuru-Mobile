import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {DEFAULT_API_BASE_URL} from '../../../config/env';

export type SettingsState = {baseUrl: string};

const initialState: SettingsState = {baseUrl: DEFAULT_API_BASE_URL ?? 'http://localhost:8080'};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    settingsRestored(state, action: PayloadAction<Partial<SettingsState>>) {
      return {...state, ...action.payload};
    },
    setBaseUrl(state, action: PayloadAction<string>) {
      state.baseUrl = action.payload.trim();
    },
  },
});

export const {settingsRestored, setBaseUrl} = settingsSlice.actions;
export default settingsSlice.reducer;
