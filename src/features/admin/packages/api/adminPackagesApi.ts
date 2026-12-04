import {baseApi} from '../../../../api/baseApi';
import {UPLOAD_TIMEOUT_MS} from '../../../../config/env';
import {ROUTES} from '../../../../config/routes';
import type {Page} from '../../../../shared/types/common.types';
import type {PackageInput, PickedImage, TravelPackage} from '../../../catalog/types/catalog.types';

export const adminPackagesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    adminPackages: build.query<Page<TravelPackage>, {page?: number; size?: number}>({
      query: params => ({url: ROUTES.adminPackages, params: {size: 50, ...params}}),
      providesTags: ['Packages'],
    }),
    savePackage: build.mutation<TravelPackage, {id?: TravelPackage['id']; body: PackageInput; image?: PickedImage | null}>({
      query: ({id, body, image}) => {
        const form = new FormData();
        // Spring reads the `package` part as JSON, so it must carry an explicit content type.
        form.append('package', {string: JSON.stringify(body), type: 'application/json'} as unknown as Blob);
        if (image) form.append('image', {uri: image.uri, name: image.name, type: image.type} as unknown as Blob);
        return {url: id ? `${ROUTES.adminPackages}/${id}` : ROUTES.adminPackages, method: id ? 'PUT' : 'POST', body: form, timeout: UPLOAD_TIMEOUT_MS};
      },
      invalidatesTags: ['Packages'],
    }),
    archivePackage: build.mutation<void, TravelPackage['id']>({
      query: id => ({url: `${ROUTES.adminPackages}/${id}`, method: 'DELETE'}),
      invalidatesTags: ['Packages'],
    }),
    restorePackage: build.mutation<TravelPackage, TravelPackage['id']>({
      query: id => ({url: `${ROUTES.adminPackages}/${id}/restore`, method: 'POST'}),
      invalidatesTags: ['Packages'],
    }),
  }),
});

export const {
  useAdminPackagesQuery,
  useSavePackageMutation,
  useArchivePackageMutation,
  useRestorePackageMutation,
} = adminPackagesApi;
