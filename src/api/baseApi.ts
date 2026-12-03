import {createApi, type BaseQueryFn} from '@reduxjs/toolkit/query/react';
import {requestRaw, type RawRequest} from './http';
import type {ProblemDetail} from './types';
import {sessionExpired} from '../features/auth/authSlice';
import {clearSession} from '../features/auth/tokenStorage';
import type {RootState} from '../app/store';

export type ApiError = {status: number; detail: string; code?: string; fields?: Record<string, string>};

export const httpContextFrom = (state: RootState) => ({
  baseUrl: state.settings.baseUrl,
  token: state.auth.status === 'signedIn' ? state.auth.token : undefined,
});

const toError = (status: number, data: unknown): ApiError => {
  const p = (data ?? {}) as ProblemDetail;
  return {
    status,
    detail: p.detail || (status === 0 ? 'Network unavailable' : `Request failed (${status})`),
    code: p.code,
    fields: p.fields,
  };
};

const baseQuery: BaseQueryFn<RawRequest | string, unknown, ApiError> = async (args, api) => {
  const req: RawRequest = typeof args === 'string' ? {url: args} : args;
  const state = api.getState() as RootState;
  const ctx = httpContextFrom(state);
  const res = await requestRaw(req, ctx);
  if (res.status >= 200 && res.status < 300) return {data: res.data};
  if (res.status === 401 && ctx.token) {
    // Token rejected → expire locally; screens show the "session expired" state.
    clearSession();
    api.dispatch(sessionExpired());
  }
  return {error: toError(res.status, res.data)};
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Packages', 'Stays', 'Bookings', 'Admin', 'Discounts', 'Offers'],
  endpoints: () => ({}),
  keepUnusedDataFor: 120,
});

export const isApiError = (e: unknown): e is ApiError =>
  typeof e === 'object' && e !== null && 'status' in e && 'detail' in e;

export const errorMessage = (e: unknown, fallback = 'Something went wrong') =>
  isApiError(e) ? e.detail : fallback;
