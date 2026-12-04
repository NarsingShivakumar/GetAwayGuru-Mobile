import {baseApi} from '../../../../api/baseApi';
import type {Discount, DiscountInput} from '../../../offers/types/offers.types';

export const adminDiscountsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    adminDiscounts: build.query<Discount[], void>({query: () => '/api/v1/admin/discounts', providesTags: ['Discounts']}),
    saveDiscount: build.mutation<Discount, {id?: Discount['id']; body: DiscountInput}>({
      query: ({id, body}) => ({url: id ? `/api/v1/admin/discounts/${id}` : '/api/v1/admin/discounts', method: id ? 'PUT' : 'POST', body}),
      invalidatesTags: ['Discounts', 'Offers', 'Packages', 'Stays'],
    }),
    setDiscountStatus: build.mutation<Discount, Pick<Discount, 'id' | 'active'>>({
      query: ({id, active}) => ({url: `/api/v1/admin/discounts/${id}/status`, method: 'PATCH', body: {active}}),
      invalidatesTags: ['Discounts', 'Offers', 'Packages', 'Stays'],
    }),
  }),
});

export const {
  useAdminDiscountsQuery,
  useSaveDiscountMutation,
  useSetDiscountStatusMutation,
} = adminDiscountsApi;
