import {baseApi} from '../../../api/baseApi';
import {ROUTES} from '../../../config/routes';
import type {Booking, BookingInput, Checkout, PriceBreakdown, PricePreviewInput} from '../types/booking.types';
import type {Page} from '../../../shared/types/common.types';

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
    /** Server-side price with automatic sales + coupon; identical to what booking will charge. */
    previewPrice: build.mutation<PriceBreakdown, PricePreviewInput>({
      query: body => ({url: ROUTES.pricePreview, method: 'POST', body}),
    }),
    cancelBooking: build.mutation<Booking, Booking['id']>({
      query: id => ({url: `${ROUTES.bookings}/${id}/cancel`, method: 'PATCH'}),
      invalidatesTags: ['Bookings'],
    }),
  }),
});

export const {useCreateBookingMutation, useDemoPaymentMutation, useBookingsQuery, useCancelBookingMutation, usePreviewPriceMutation} = bookingApi;
