import {baseApi} from '../../../api/baseApi';
import {ROUTES} from '../../../config/routes';
import type {Offer} from '../types/offers.types';

/** Public offers shown on Home and the Offers tab. */
export const offersApi = baseApi.injectEndpoints({
  endpoints: build => ({
    offers: build.query<Offer[], void>({query: () => ROUTES.offers, providesTags: ['Offers']}),
  }),
});

export const {useOffersQuery} = offersApi;
