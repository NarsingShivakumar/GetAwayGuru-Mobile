/** Discounts (admin) and live offers (/api/v1/admin/discounts, /api/v1/offers). */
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
