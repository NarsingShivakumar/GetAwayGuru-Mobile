import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {DEFAULT_CONFIG} from '../constants/defaultConfig';
import type {MobileConfig} from '../types/config.types';


export type ConfigSource = 'bundled' | 'cache' | 'network' | 'preview';


export type ConfigState = {
  config: MobileConfig;
  source: ConfigSource;
  etag?: string | null;
  syncing: boolean;
  lastSyncedAt?: number;
  lastError?: string;
  /** Admin-only local preview; never persisted. */
  previewing: boolean;
  /** Last published config, restored when the preview ends. */
  beforePreview?: Pick<ConfigState, 'config' | 'source' | 'etag'>;
};

const initialState: ConfigState = {config: DEFAULT_CONFIG, source: 'bundled', syncing: false, previewing: false};

const configSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    syncStarted(state) {
      state.syncing = true;
    },
    /** Applies a validated config atomically — one state replacement. */
    configApplied(state, action: PayloadAction<Pick<ConfigState, 'config' | 'source'> & Partial<Pick<ConfigState, 'etag'>>>) {
      state.config = action.payload.config;
      state.source = action.payload.source;
      if (action.payload.etag !== undefined) state.etag = action.payload.etag;
      state.syncing = false;
      state.lastError = undefined;
      state.lastSyncedAt = Date.now();
      state.previewing = false;
      state.beforePreview = undefined;
    },
    /** Renders an unpublished draft locally (admin only). Network sync pauses meanwhile. */
    previewStarted(state, action: PayloadAction<MobileConfig>) {
      if (!state.previewing) state.beforePreview = {config: state.config, source: state.source, etag: state.etag};
      state.config = action.payload;
      state.source = 'preview';
      state.previewing = true;
    },
    previewEnded(state) {
      if (state.beforePreview) {
        state.config = state.beforePreview.config;
        state.source = state.beforePreview.source;
        state.etag = state.beforePreview.etag;
      }
      state.beforePreview = undefined;
      state.previewing = false;
    },
    configUnchanged(state) {
      state.syncing = false;
      state.lastError = undefined;
      state.lastSyncedAt = Date.now();
    },
    /** Keeps the last good config; only records why the update was rejected. */
    configRejected(state, action: PayloadAction<string>) {
      state.syncing = false;
      state.lastError = action.payload;
    },
  },
});

export const {syncStarted, configApplied, configUnchanged, configRejected, previewStarted, previewEnded} = configSlice.actions;
export default configSlice.reducer;
