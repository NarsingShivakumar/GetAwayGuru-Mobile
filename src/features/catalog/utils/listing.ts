import type {PackageCategory, ProductType, TravelPackage} from '../types/catalog.types';

/** Card view-model built from the backend PackageView. Field types are borrowed from the API types. */
export type Listing = Pick<TravelPackage, 'id' | 'location' | 'imageUrl' | 'category'> & {
  type: ProductType;
  title: TravelPackage['name'];
  /** What the customer pays now (sale price when a sale is live). */
  price: number;
  /** Struck-through list price — only when a server-side sale applies. */
  originalPrice?: number | null;
  saleLabel?: TravelPackage['discountLabel'];
  priceSuffix: string;
  meta: string;
};

export const listingKey = (l: Pick<Listing, 'type' | 'id'>) => `${l.type}:${l.id}`;

export const CATEGORY_LABEL: Record<PackageCategory, string> = {affordable: 'Budget', luxury: 'Luxury', coupleFriendly: 'Couples'};

/** "3 days, 4 nights in Munnar" → {days: 3, nights: 4}; undefined when the text has no duration. */
export function parseDuration(text: string): {days?: number; nights?: number} {
  const days = text.match(/(\d+)\s*days?/i)?.[1];
  const nights = text.match(/(\d+)\s*nights?/i)?.[1];
  return {days: days ? Number(days) : undefined, nights: nights ? Number(nights) : undefined};
}

export const durationLabel = (text: string) => {
  const {days, nights} = parseDuration(text);
  if (days && nights) return `${days}D / ${nights}N`;
  if (days) return `${days} days`;
  if (nights) return `${nights} nights`;
  return undefined;
};

export const effectivePrice = (p: Pick<TravelPackage, 'price' | 'salePrice'>) => (p.salePrice != null && p.salePrice < p.price ? p.salePrice : p.price);

export const packageToListing = (p: TravelPackage): Listing => {
  const sale = p.salePrice != null && p.salePrice < p.price;
  return {
    type: 'PACKAGE',
    id: p.id,
    title: p.name,
    location: p.location,
    imageUrl: p.imageUrl,
    category: p.category,
    price: effectivePrice(p),
    originalPrice: sale ? p.price : null,
    saleLabel: sale ? p.discountLabel : null,
    priceSuffix: '/ person',
    meta: [durationLabel(p.description), CATEGORY_LABEL[p.category], p.region === 'INTERNATIONAL' ? 'International' : undefined].filter(Boolean).join(' · '),
  };
};

/**
 * Home chip queries from the backend config: "category:<name>", "location:<name>" or free text.
 */
export function parseChipQuery(query: string): {category?: PackageCategory; location?: string; q?: string} {
  const [kind, ...rest] = query.split(':');
  const value = rest.join(':').trim();
  if (kind === 'category' && (value === 'affordable' || value === 'luxury' || value === 'coupleFriendly')) return {category: value};
  if (kind === 'location' && value) return {location: value};
  return {q: query.trim() || undefined};
}
