import {baseApi} from '../../../../api/baseApi';
import type {AdminTheme, ThemeInput} from '../types/admin.types';

export const adminThemesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    adminThemes: build.query<AdminTheme[], void>({query: () => '/api/v1/admin/mobile/themes', providesTags: ['Admin']}),
    createTheme: build.mutation<AdminTheme, ThemeInput>({
      query: body => ({url: '/api/v1/admin/mobile/themes', method: 'POST', body}),
      invalidatesTags: ['Admin'],
    }),
    updateTheme: build.mutation<AdminTheme, {id: AdminTheme['id']; body: ThemeInput}>({
      query: ({id, body}) => ({url: `/api/v1/admin/mobile/themes/${encodeURIComponent(id)}`, method: 'PUT', body}),
      invalidatesTags: ['Admin'],
    }),
    archiveTheme: build.mutation<void, AdminTheme['id']>({
      query: id => ({url: `/api/v1/admin/mobile/themes/${encodeURIComponent(id)}`, method: 'DELETE'}),
      invalidatesTags: ['Admin'],
    }),
  }),
});

export const {
  useAdminThemesQuery,
  useCreateThemeMutation,
  useUpdateThemeMutation,
  useArchiveThemeMutation,
} = adminThemesApi;
