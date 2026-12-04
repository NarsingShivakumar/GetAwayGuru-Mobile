import {fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError} from '@reduxjs/toolkit/query/react';
import {REQUEST_TIMEOUT_MS} from '../config/env';
import {AUTH_ROUTES} from '../config/routes';
import {normalizeBaseUrl} from '../shared/utils/baseUrl';
import type {RootState} from '../store';

/** The base URL the API layer is currently using (kept so error messages can say which server failed). */
let activeBaseUrl = '';
export const setActiveBaseUrl = (url: string) => {
  activeBaseUrl = url;
};
export const getActiveBaseUrl = () => activeBaseUrl;


/** One `fetchBaseQuery` per server address (the address can be changed at runtime under Developer). */
const queries = new Map<string, ReturnType<typeof fetchBaseQuery>>();
const queryFor = (baseUrl: string) => {
  let q = queries.get(baseUrl);
  if (!q) {
    q = fetchBaseQuery({
      baseUrl,
      timeout: REQUEST_TIMEOUT_MS,
      prepareHeaders: (headers, {getState, arg}) => {
        headers.set('Accept', 'application/json');
        // The server answers an expired bearer token with 401 even on public routes, so login/refresh/logout never send one.
        const url = typeof arg === 'string' ? arg : arg.url;
        const auth = (getState() as RootState).auth;
        // A session is only ever sent to the server that issued it.
        const sameServer = auth.baseUrl === normalizeBaseUrl((getState() as RootState).settings.baseUrl);
        if (auth.status === 'signedIn' && sameServer && !AUTH_ROUTES.includes(url)) headers.set('Authorization', `Bearer ${auth.token}`);
        return headers;
      },
    });
    queries.set(baseUrl, q);
  }
  return q;
};

/**
 * RTK Query's documented "dynamic base URL" pattern: request, headers, timeout, JSON handling and the
 * error shape all come from `fetchBaseQuery`; this only picks the server address from settings.
 */
export const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  const baseUrl = normalizeBaseUrl((api.getState() as RootState).settings.baseUrl);
  setActiveBaseUrl(baseUrl);
  const started = Date.now();
  const result = await queryFor(baseUrl)(args, api, extraOptions);

  if (__DEV__) {
    const target = typeof args === 'string' ? args : args.url;
    const status = result.error ? result.error.status : result.meta?.response?.status;
    console.log('[HTTP]', (typeof args === 'string' ? 'GET' : args.method ?? 'GET').toUpperCase(), `${baseUrl}${target}`, status, `${Date.now() - started}ms`);
  }
  return result;
};
