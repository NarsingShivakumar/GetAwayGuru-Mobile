import {baseApi} from '../../../../api/baseApi';
import type {DraftConfigInput, MobileConfig} from '../../../remoteConfig/types/config.types';
import type {Publication} from '../../themes/types/admin.types';

export const campaignsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    adminDraft: build.query<MobileConfig, void>({query: () => '/api/v1/admin/mobile/config', providesTags: ['Admin']}),
    saveDraft: build.mutation<MobileConfig, DraftConfigInput>({
      query: body => ({url: '/api/v1/admin/mobile/config', method: 'PUT', body}),
      invalidatesTags: ['Admin'],
    }),
    publish: build.mutation<MobileConfig, void>({
      query: () => ({url: '/api/v1/admin/mobile/publish', method: 'POST', body: {}}),
      invalidatesTags: ['Admin'],
    }),
    publications: build.query<Publication[], void>({query: () => ({url: '/api/v1/admin/mobile/publications', params: {size: 10}}), providesTags: ['Admin']}),
    rollback: build.mutation<MobileConfig, Publication['version']>({
      query: version => ({url: `/api/v1/admin/mobile/publications/${version}/rollback`, method: 'POST'}),
      invalidatesTags: ['Admin'],
    }),
    runSchedule: build.mutation<MobileConfig | null, void>({
      query: () => ({url: '/api/v1/admin/mobile/schedule/run', method: 'POST'}),
      invalidatesTags: ['Admin'],
    }),
  }),
});

export const {
  useAdminDraftQuery,
  useSaveDraftMutation,
  usePublishMutation,
  usePublicationsQuery,
  useRollbackMutation,
  useRunScheduleMutation,
} = campaignsApi;
