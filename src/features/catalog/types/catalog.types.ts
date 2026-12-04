/** Catalogue: packages and destinations (/GetAwayGuru/packages, /destinations). */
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

/** Admin create/update body (sent as the `package` JSON part of a multipart request). */
export type PackageInput = Pick<TravelPackage, 'name' | 'description' | 'location' | 'category' | 'region' | 'price'>;

/** A photo chosen on the device. */
export type PickedImage = {uri: string; name: string; type: string};

/** GET /GetAwayGuru/destinations — mirrors ApiDtos.Destination. */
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
