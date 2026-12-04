/** RTK Query cache tags shared by every feature API. */
export const API_TAGS = ['Packages', 'Stays', 'Bookings', 'Admin', 'Discounts', 'Offers'] as const;
export type ApiTag = (typeof API_TAGS)[number];
