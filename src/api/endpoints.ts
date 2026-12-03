import {baseApi} from './baseApi';
import type {
  AdminTheme,
  AuthResponse,
  Booking,
  BookingInput,
  CatalogQuery,
  Checkout,
  Destination,
  Discount,
  DiscountInput,
  LoginInput,
  Offer,
  Page,
  PriceBreakdown,
  PackageInput,
  PickedImage,
  PricePreviewInput,
  Publication,
  SignupInput,
  ThemeInput,
  TravelPackage,
} from './types';
import type {DraftConfigInput, MobileConfig} from '../config/types';
import {ROUTES} from '../config/env';

/** Catalogue: existing /GetAwayGuru routes (search/sort/price filters added on the backend). */
export const catalogApi = baseApi.injectEndpoints({
  endpoints: build => ({
    destinations: build.query<Destination[], void>({query: () => ROUTES.destinations, providesTags: ['Packages']}),
    packages: build.query<Page<TravelPackage>, CatalogQuery>({
      query: params => ({url: ROUTES.packages, params}),
      providesTags: ['Packages'],
    }),
    packageById: build.query<TravelPackage, TravelPackage['id']>({
      query: id => `${ROUTES.packages}/${id}`,
      providesTags: (_r, _e, id) => [{type: 'Packages', id}],
    }),
    offers: build.query<Offer[], void>({query: () => ROUTES.offers, providesTags: ['Offers']}),
    /** Server-side price with automatic sales + coupon; identical to what booking will charge. */
    previewPrice: build.mutation<PriceBreakdown, PricePreviewInput>({
      query: body => ({url: ROUTES.pricePreview, method: 'POST', body}),
    }),
  }),
});

/** Bookings: existing /GetAwayGuru/bookings flow (create → simulated demo payment), plus cancel. */
export const bookingApi = baseApi.injectEndpoints({
  endpoints: build => ({
    createBooking: build.mutation<Checkout, BookingInput>({
      query: body => ({url: ROUTES.bookings, method: 'POST', body}),
      invalidatesTags: ['Bookings', 'Offers'],
    }),
    /** Simulated payment (backend PAYMENT_MODE=demo). The backend may force PAYMENT_FAILED via SIMULATE_BOOKING. */
    demoPayment: build.mutation<Booking, Booking['id']>({
      query: id => ({url: `${ROUTES.bookings}/${id}/demo-payment`, method: 'POST', body: {success: true}}),
      invalidatesTags: ['Bookings'],
    }),
    /** All of the user's bookings; tabs are derived client-side from status + travel date. */
    bookings: build.query<Page<Booking>, void>({
      query: () => ({url: ROUTES.bookings, params: {page: 0, size: 100}}),
      providesTags: ['Bookings'],
    }),
    cancelBooking: build.mutation<Booking, Booking['id']>({
      query: id => ({url: `${ROUTES.bookings}/${id}/cancel`, method: 'PATCH'}),
      invalidatesTags: ['Bookings'],
    }),
  }),
});

export const authApi = baseApi.injectEndpoints({
  endpoints: build => ({
    login: build.mutation<AuthResponse, LoginInput>({
      query: body => ({url: ROUTES.login, method: 'POST', body}),
    }),
    signup: build.mutation<{message: string}, SignupInput>({
      query: body => ({url: ROUTES.signup, method: 'POST', body}),
    }),
  }),
});

export const adminApi = baseApi.injectEndpoints({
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
    publications: build.query<Publication[], void>({query: () => ({url: '/api/v1/admin/mobile/publications', params: {size: 10}}), providesTags: ['Admin']}),
    rollback: build.mutation<MobileConfig, Publication['version']>({
      query: version => ({url: `/api/v1/admin/mobile/publications/${version}/rollback`, method: 'POST'}),
      invalidatesTags: ['Admin'],
    }),
    runSchedule: build.mutation<MobileConfig | null, void>({
      query: () => ({url: '/api/v1/admin/mobile/schedule/run', method: 'POST'}),
      invalidatesTags: ['Admin'],
    }),
    adminDiscounts: build.query<Discount[], void>({query: () => '/api/v1/admin/discounts', providesTags: ['Discounts']}),
    saveDiscount: build.mutation<Discount, {id?: Discount['id']; body: DiscountInput}>({
      query: ({id, body}) => ({url: id ? `/api/v1/admin/discounts/${id}` : '/api/v1/admin/discounts', method: id ? 'PUT' : 'POST', body}),
      invalidatesTags: ['Discounts', 'Offers', 'Packages', 'Stays'],
    }),
    setDiscountStatus: build.mutation<Discount, Pick<Discount, 'id' | 'active'>>({
      query: ({id, active}) => ({url: `/api/v1/admin/discounts/${id}/status`, method: 'PATCH', body: {active}}),
      invalidatesTags: ['Discounts', 'Offers', 'Packages', 'Stays'],
    }),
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
        return {url: id ? `${ROUTES.adminPackages}/${id}` : ROUTES.adminPackages, method: id ? 'PUT' : 'POST', body: form};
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
    adminDraft: build.query<MobileConfig, void>({query: () => '/api/v1/admin/mobile/config', providesTags: ['Admin']}),
    saveDraft: build.mutation<MobileConfig, DraftConfigInput>({
      query: body => ({url: '/api/v1/admin/mobile/config', method: 'PUT', body}),
      invalidatesTags: ['Admin'],
    }),
    publish: build.mutation<MobileConfig, void>({
      query: () => ({url: '/api/v1/admin/mobile/publish', method: 'POST', body: {}}),
      invalidatesTags: ['Admin'],
    }),
  }),
});

export const {useDestinationsQuery, usePackagesQuery, usePackageByIdQuery, useOffersQuery, usePreviewPriceMutation} = catalogApi;
export const {useCreateBookingMutation, useDemoPaymentMutation, useBookingsQuery, useCancelBookingMutation} = bookingApi;
export const {useLoginMutation, useSignupMutation} = authApi;
export const {
  useAdminThemesQuery,
  useAdminDraftQuery,
  useSaveDraftMutation,
  usePublishMutation,
  useCreateThemeMutation,
  useUpdateThemeMutation,
  useArchiveThemeMutation,
  usePublicationsQuery,
  useRollbackMutation,
  useRunScheduleMutation,
  useAdminPackagesQuery,
  useSavePackageMutation,
  useArchivePackageMutation,
  useRestorePackageMutation,
  useAdminDiscountsQuery,
  useSaveDiscountMutation,
  useSetDiscountStatusMutation,
} = adminApi;
