/** Domain types for the GetAwayGuru REST API (target contract: /api/v1). */
import type {MobileConfig, Motif, ScreenTitles, ThemeTokens} from '../config/types';

export type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type ProblemDetail = Partial<{
  status: number;
  title: string;
  detail: string;
  code: string;
  fields: Record<string, string>;
}>;

export type PackageCategory = 'affordable' | 'luxury' | 'coupleFriendly';
export type Region = 'NATIONAL' | 'INTERNATIONAL';
export type ProductType = 'PACKAGE';

/** GET /GetAwayGuru/packages[/{id}] — mirrors ApiDtos.PackageView. */
export type TravelPackage = {
  id: number;
  name: string;
  description: string;
  location: string;
  category: PackageCategory;
  region: Region;
  /** List price per traveller. */
  price: number;
  /** Server-relative, e.g. /GetAwayGuru/packages/12/image */
  imageUrl: string;
  active: boolean;
  /** Present only while an automatic sale applies. */
  salePrice?: number | null;
  discountLabel?: string | null;
};

/** GET /GetAwayGuru/destinations — mirrors ApiDtos.Destination. */
/** Admin create/update body (sent as the `package` JSON part of a multipart request). */
export type PackageInput = Pick<TravelPackage, 'name' | 'description' | 'location' | 'category' | 'region' | 'price'>;

/** A photo chosen on the device. */
export type PickedImage = {uri: string; name: string; type: string};

export type Destination = {title: string; region: Region; imageUrl: string};

export type SortKey = 'recommended' | 'price_asc' | 'price_desc' | 'name_asc';

export type CatalogQuery = Partial<{
  q: string;
  location: string;
  category: PackageCategory;
  minPrice: number;
  maxPrice: number;
  sort: SortKey;
  page: number;
  size: number;
}>;

// ---------------------------------------------------------------- bookings (existing /GetAwayGuru/bookings)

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

// ---------------------------------------------------------------- auth

export type UserRole = 'USER' | 'ADMIN';

export type SignupInput = {username: string; email: string; phoneNumber: string; password: string};
export type LoginInput = Pick<SignupInput, 'username' | 'password'>;

export type AuthResponse = Pick<SignupInput, 'username'> & {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  role: UserRole;
};

// ---------------------------------------------------------------- themes (admin)

/** GET /api/v1/admin/mobile/themes — mirrors ThemeView.java. */
export type AdminTheme = {
  id: MobileConfig['activeThemeId'];
  name: string;
  homeTitle: ScreenTitles['home'];
  heroSubtitle?: string | null;
  motif: Motif;
  offerCode?: string | null;
  tokens: ThemeTokens;
  startsAt?: string | null;
  endsAt?: string | null;
  scheduledNow: boolean;
  updatedBy: string;
  updatedAt: string;
  version: number;
};

/** Server-owned fields are omitted; `id` is only sent on create. */
export type ThemeInput = Omit<AdminTheme, 'scheduledNow' | 'updatedBy' | 'updatedAt' | 'version' | 'id'> & {id?: AdminTheme['id']};

export type Publication = {version: number; themeId: string; themeName?: string; active: boolean; publishedBy: string; publishedAt: string};

// ---------------------------------------------------------------- discounts & offers

export const OCCASIONS = ['FESTIVAL', 'ANNIVERSARY', 'SEASONAL', 'FLASH', 'GENERAL'] as const;
export type Occasion = (typeof OCCASIONS)[number];
export type DiscountType = 'PERCENT' | 'FLAT';
export const DISCOUNT_SCOPES = ['ALL', 'CATEGORY', 'LOCATION', 'PACKAGE'] as const;
export type DiscountScope = (typeof DISCOUNT_SCOPES)[number];

/** GET /api/v1/admin/discounts — mirrors DiscountView.java. `code: null` = automatic sale. */
export type Discount = {
  id: number;
  code: string | null;
  name: string;
  description?: string | null;
  occasion: Occasion;
  type: DiscountType;
  value: number;
  maxDiscount?: number | null;
  minOrderAmount?: number | null;
  scope: DiscountScope;
  scopeValue?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  usedCount: number;
  active: boolean;
  automatic: boolean;
  updatedBy: string;
  updatedAt: string;
  version: number;
};

export type DiscountInput = Omit<Discount, 'id' | 'usedCount' | 'automatic' | 'updatedBy' | 'updatedAt' | 'version'>;

/** GET /api/v1/offers — public view of a live offer. */
export type Offer = Pick<
  Discount,
  'code' | 'name' | 'description' | 'occasion' | 'type' | 'value' | 'maxDiscount' | 'minOrderAmount' | 'scope' | 'scopeValue' | 'endsAt' | 'automatic'
> & {label: string};

