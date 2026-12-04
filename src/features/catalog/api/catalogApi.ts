import {baseApi} from '../../../api/baseApi';
import {ROUTES} from '../../../config/routes';
import {compactParams} from '../../../shared/utils/params';
import type {CatalogQuery, Destination, TravelPackage} from '../types/catalog.types';
import type {Page} from '../../../shared/types/common.types';

/** Catalogue: existing /GetAwayGuru routes (search/sort/price filters added on the backend). */
export const catalogApi = baseApi.injectEndpoints({
  endpoints: build => ({
    destinations: build.query<Destination[], void>({query: () => ROUTES.destinations, providesTags: ['Packages']}),
    packages: build.query<Page<TravelPackage>, CatalogQuery>({
      query: params => ({url: ROUTES.packages, params: compactParams(params)}),
      providesTags: ['Packages'],
    }),
    packageById: build.query<TravelPackage, TravelPackage['id']>({
      query: id => `${ROUTES.packages}/${id}`,
      providesTags: (_r, _e, id) => [{type: 'Packages', id}],
    }),
  }),
});

export const {useDestinationsQuery, usePackagesQuery, usePackageByIdQuery} = catalogApi;
