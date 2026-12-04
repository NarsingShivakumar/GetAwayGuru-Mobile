import type {PackageInput, PickedImage, Region, TravelPackage} from '../../../catalog/types/catalog.types';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const REGIONS: readonly Region[] = ['NATIONAL', 'INTERNATIONAL'];
export const REGION_LABEL: Record<Region, string> = {NATIONAL: 'India', INTERNATIONAL: 'International'};

/** Form state keeps price as text so partial input ("12.") is editable. */
export type PackageDraft = Omit<PackageInput, 'price'> & {price: string};

export const emptyDraft = (): PackageDraft => ({name: '', description: '', location: '', category: 'affordable', region: 'NATIONAL', price: ''});

export const draftFrom = (p?: TravelPackage): PackageDraft =>
  p ? {name: p.name, description: p.description, location: p.location, category: p.category, region: p.region, price: String(p.price)} : emptyDraft();

export type DraftErrors = Partial<Record<keyof PackageDraft | 'image', string>>;

/** Mirrors the backend PackageInput constraints so most mistakes are caught before the request. */
export function validateDraft(d: PackageDraft, opts: {hasImage: boolean}): {errors: DraftErrors; input?: PackageInput} {
  const errors: DraftErrors = {};
  const name = d.name.trim();
  const description = d.description.trim();
  const location = d.location.trim();
  const price = Number(d.price);
  if (!name) errors.name = 'Enter a package name';
  else if (name.length > 160) errors.name = 'At most 160 characters';
  if (!description) errors.description = 'Add a short description';
  else if (description.length > 4000) errors.description = 'At most 4000 characters';
  if (!location) errors.location = 'Enter a location';
  else if (location.length > 100) errors.location = 'At most 100 characters';
  if (!d.price.trim() || !Number.isFinite(price) || price < 1) errors.price = 'Enter a price of at least ₹1';
  else if (price > 10_000_000) errors.price = 'Price is too high';
  else if (!/^\d{1,8}(\.\d{1,2})?$/.test(d.price.trim())) errors.price = 'Use up to 2 decimal places';
  if (!opts.hasImage) errors.image = 'Add a photo';
  if (Object.keys(errors).length) return {errors};
  return {errors, input: {name, description, location, category: d.category, region: d.region, price}};
}

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export type PickResult = {image: PickedImage} | {error: string};

/** Validates a picker asset; the backend accepts JPEG, PNG, WebP and GIF up to 5 MB. */
export function toPickedImage(asset: {uri?: string; fileName?: string; type?: string; fileSize?: number}): PickResult {
  if (!asset.uri) return {error: 'Could not read that image'};
  const type = asset.type ?? 'image/jpeg';
  if (!ALLOWED.includes(type)) return {error: 'Use a JPEG, PNG, WebP or GIF image'};
  if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) return {error: 'Image must be at most 5 MB'};
  return {image: {uri: asset.uri, name: asset.fileName ?? `package-${Date.now()}.jpg`, type}};
}
