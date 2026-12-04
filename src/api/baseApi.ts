import {createApi} from '@reduxjs/toolkit/query/react';
import {API_TAGS} from './apiTags';
import {baseQueryWithAuth} from './baseQueryWithAuth';

/** The single RTK Query API. Each feature adds its endpoints with `baseApi.injectEndpoints` in `features/<name>/api`. */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: [...API_TAGS],
  endpoints: () => ({}),
  keepUnusedDataFor: 120,
});
