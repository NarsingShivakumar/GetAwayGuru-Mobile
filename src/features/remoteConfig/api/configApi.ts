import type {FetchBaseQueryMeta} from '@reduxjs/toolkit/query';
import {baseApi} from '../../../api/baseApi';
import {ROUTES} from '../../../config/routes';

/** Raw result of GET /api/v1/mobile/config: 200 with the body, or 304 (unchanged) with no body. */
export type ConfigResponse = {status: number; etag: string | null; data: unknown};

export const configApi = baseApi.injectEndpoints({
  endpoints: build => ({
    mobileConfig: build.query<ConfigResponse, {etag?: string}>({
      query: ({etag}) => ({
        url: ROUTES.config,
        params: {locale: 'en'},
        headers: etag ? {'If-None-Match': etag} : undefined,
        // 304 Not Modified is a success for this call.
        validateStatus: response => response.ok || response.status === 304,
      }),
      transformResponse: (data: unknown, meta?: FetchBaseQueryMeta) => ({
        status: meta?.response?.status ?? 200,
        etag: meta?.response?.headers.get('ETag') ?? null,
        data,
      }),
    }),
  }),
});
