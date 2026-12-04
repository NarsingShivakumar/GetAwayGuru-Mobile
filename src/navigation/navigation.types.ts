import type {NavigatorScreenParams} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {Booking} from '../features/booking';
import type {CatalogQuery, TravelPackage} from '../features/catalog';

/** Explore filters that can be opened from Home (chips, destination tiles, CTAs). */
export type ExploreParams = Pick<CatalogQuery, 'q' | 'location' | 'category'> & {
  /** Changes on every navigation so repeated taps re-apply params. */
  nonce?: number;
};

/** Route names are stable screen ids from config (`tabs[].screen`), never display titles. */
export type TabParamList = {
  home: undefined;
  explore: ExploreParams | undefined;
  wishlist: undefined;
  trips: undefined;
  profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  PackageDetail: {id: number};
  Checkout: {packageId: TravelPackage['id']};
  BookingSuccess: {booking: Booking};
  TripDetail: {id: Booking['id']};
  Login: undefined;
  Register: undefined;
  Admin: undefined;
  AdminHome: undefined;
  AdminPackages: undefined;
  AdminPackageEditor: {pkg?: TravelPackage} | undefined;
  Offers: undefined;
  ThemeEditor: {id?: string} | undefined;
  Discounts: undefined;
  DiscountEditor: {id?: number; template?: import('../features/admin').DiscountTemplate} | undefined;
  Developer: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
