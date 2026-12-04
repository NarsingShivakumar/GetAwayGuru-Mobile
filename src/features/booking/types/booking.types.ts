/** Bookings (/GetAwayGuru/bookings) and server price preview (/api/v1/offers/preview). */
import type {TravelPackage} from '../../catalog/types/catalog.types';

export type BookingStatus = 'PENDING_PAYMENT' | 'CONFIRMED' | 'PAYMENT_FAILED' | 'CANCELLED';

/** Mirrors ApiDtos.BookingView. */
export type Booking = {
  id: number;
  packageId: TravelPackage['id'];
  packageName: TravelPackage['name'];
  location: TravelPackage['location'];
  unitPrice: number;
  travellers: number;
  travelDate: string; // yyyy-MM-dd
  totalAmount: number;
  currency: string;
  status: BookingStatus;
  paymentMode: 'DEMO' | 'RAZORPAY_TEST';
  orderId?: string | null;
  paymentId?: string | null;
  createdAt: string;
  paidAt?: string | null;
  originalAmount?: number | null;
  discountAmount?: number | null;
  couponCode?: string | null;
  cancelledAt?: string | null;
  cancellable: boolean;
};

/** POST /GetAwayGuru/bookings — `requestId` is the idempotency key (same details → same booking). */
export type BookingInput = Pick<Booking, 'packageId' | 'travelDate' | 'travellers'> & {requestId: string; couponCode?: string};

/** Response of POST /GetAwayGuru/bookings. `keyId` is set only in Razorpay test mode. */
export type Checkout = {booking: Booking; keyId?: string | null; amountPaise: number};

export type TripsFilter = 'upcoming' | 'completed' | 'cancelled';

// ---------------------------------------------------------------- pricing (/api/v1/offers/preview)

export type PricePreviewInput = Pick<BookingInput, 'packageId' | 'travellers' | 'couponCode'>;
export type PriceLine = {label: string; amount: number};
/** Server breakdown — the same numbers the booking will charge. */
export type PriceBreakdown = {
  packageId: number;
  unitPrice: number;
  saleUnitPrice: number;
  travellers: number;
  subtotal: number;
  automaticDiscount: number;
  automaticLabel?: string | null;
  couponCode?: string | null;
  couponDiscount: number;
  total: number;
  currency: string;
  lines: PriceLine[];
};
