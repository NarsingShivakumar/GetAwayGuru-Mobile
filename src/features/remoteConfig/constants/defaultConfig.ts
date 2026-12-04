import type {MobileConfig, Motif, ThemeTokens} from '../types/config.types';

const spacing = {xs: 4, sm: 8, md: 16, lg: 24, xl: 32};
const radius = {sm: 10, md: 16, lg: 24, pill: 999};
const typography = {display: 30, title: 22, heading: 17, body: 15, caption: 12};

type Palette = Pick<
  ThemeTokens,
  'primary' | 'secondary' | 'accent' | 'background' | 'surface' | 'surfaceAlt' | 'textPrimary' | 'textSecondary' | 'border' | 'onPrimary' | 'mode'
>;
const tokens = (p: Palette): ThemeTokens => ({error: '#C62828', success: '#15803D', ...p, spacing, radius, typography});

/** Theme metadata shared by the bundled offline fallback and the admin "Start from" presets. */
export type BundledTheme = {
  name: string;
  homeTitle: string;
  heroSubtitle?: string;
  motif: Motif;
  offerCode?: string;
  tokens: ThemeTokens;
  /** Campaign window (ISO, IST offsets) — the backend scheduler activates/reverts it. */
  startsAt?: string;
  endsAt?: string;
};

/**
 * Same palettes and campaigns the backend seeds (MobileSeed.java). Bundled so first launch works
 * offline and so admins can start new themes from a known-good palette.
 */
export const BUNDLED_THEMES: Record<string, BundledTheme> = {
  default: {
    name: 'Default · Explore',
    homeTitle: 'Find your next getaway',
    heroSubtitle: 'Handpicked stays and holidays across India',
    motif: 'none',
    offerCode: 'GETAWAY10',
    tokens: tokens({primary: '#0F766E', secondary: '#0E7490', accent: '#F59E0B', background: '#F3FAF9', surface: '#FFFFFF', surfaceAlt: '#E3F4F1', textPrimary: '#0B2A2E', textSecondary: '#557074', border: '#D5E8E5', onPrimary: '#FFFFFF', mode: 'light'}),
  },
  summer: {
    name: 'Summer · Beach escape',
    homeTitle: 'Summer starts here',
    heroSubtitle: 'Beach escapes and island hops',
    motif: 'sun',
    offerCode: 'GETAWAY10',
    tokens: tokens({primary: '#C2410C', secondary: '#EA7A4B', accent: '#1B9AAA', background: '#FFF8F0', surface: '#FFFFFF', surfaceAlt: '#FCEBD9', textPrimary: '#3A1F14', textSecondary: '#7D5A4A', border: '#F3DCC6', onPrimary: '#FFFFFF', mode: 'light'}),
  },
  festival: {
    name: 'Festival · Travel deals',
    homeTitle: 'Celebrate with a getaway',
    heroSubtitle: 'Festive deals on family holidays',
    motif: 'sparkles',
    offerCode: 'GETAWAY10',
    tokens: tokens({primary: '#6D28D9', secondary: '#8B5CF6', accent: '#D4A017', background: '#FAF7FF', surface: '#FFFFFF', surfaceAlt: '#EFE7FD', textPrimary: '#24123F', textSecondary: '#66558A', border: '#E4D9F8', onPrimary: '#FFFFFF', mode: 'light'}),
  },
  diwali: {
    name: 'Diwali · Festival of Lights',
    homeTitle: 'Light up your Diwali getaway',
    heroSubtitle: 'Diyas, sweets and family time — book your festive trip',
    motif: 'fireworks',
    offerCode: 'DIWALI20',
    startsAt: '2027-10-22T00:00:00+05:30',
    endsAt: '2027-11-03T00:00:00+05:30',
    tokens: tokens({primary: '#9A1B3C', secondary: '#E8590C', accent: '#F2B705', background: '#FFF8EC', surface: '#FFFFFF', surfaceAlt: '#FDEBD0', textPrimary: '#3B0A17', textSecondary: '#7A4B3A', border: '#F3D9B1', onPrimary: '#FFFFFF', mode: 'light'}),
  },
  christmas: {
    name: 'Christmas · Winter wonderland',
    homeTitle: 'Merry Christmas, wanderer',
    heroSubtitle: 'Snowy escapes and cosy stays for the holidays',
    motif: 'snowfall',
    offerCode: 'XMAS2500',
    startsAt: '2026-12-15T00:00:00+05:30',
    endsAt: '2026-12-31T18:00:00+05:30',
    tokens: tokens({primary: '#B3122E', secondary: '#1E6B45', accent: '#E0B040', background: '#F7FAF8', surface: '#FFFFFF', surfaceAlt: '#E6F2EA', textPrimary: '#14231B', textSecondary: '#4F6358', border: '#D5E5DA', onPrimary: '#FFFFFF', mode: 'light'}),
  },
  'new-year': {
    name: 'New Year · Countdown',
    homeTitle: 'Ring in the New Year somewhere new',
    heroSubtitle: 'Countdown parties, beach nights and hill sunrises',
    motif: 'fireworks',
    offerCode: 'NEWYEAR15',
    startsAt: '2026-12-31T18:00:00+05:30',
    endsAt: '2027-01-03T00:00:00+05:30',
    tokens: tokens({primary: '#1E2A78', secondary: '#5B3FD9', accent: '#F5C542', background: '#F6F7FF', surface: '#FFFFFF', surfaceAlt: '#E8EAFB', textPrimary: '#0F1640', textSecondary: '#4A5280', border: '#DADDF3', onPrimary: '#FFFFFF', mode: 'light'}),
  },
  holi: {
    name: 'Holi · Festival of Colours',
    homeTitle: 'Splash into a colourful Holi trip',
    heroSubtitle: 'Bright colours, great food and long weekends',
    motif: 'colours',
    offerCode: 'HOLI15',
    startsAt: '2027-03-19T00:00:00+05:30',
    endsAt: '2027-03-25T00:00:00+05:30',
    tokens: tokens({primary: '#C2185B', secondary: '#7B2FF7', accent: '#FFB400', background: '#FFF7FB', surface: '#FFFFFF', surfaceAlt: '#FBE4EF', textPrimary: '#2D0B1E', textSecondary: '#6E4A5E', border: '#F2D3E2', onPrimary: '#FFFFFF', mode: 'light'}),
  },
  anniversary: {
    name: 'Anniversary · Thank you sale',
    homeTitle: 'Our anniversary, your getaway',
    heroSubtitle: 'Thank you for travelling with us — anniversary prices inside',
    motif: 'confetti',
    offerCode: 'ANNIV12',
    tokens: tokens({primary: '#0B6E4F', secondary: '#128C7E', accent: '#FF7A59', background: '#F2FBF8', surface: '#FFFFFF', surfaceAlt: '#DDF2EA', textPrimary: '#082A20', textSecondary: '#4C6F65', border: '#CBE7DC', onPrimary: '#FFFFFF', mode: 'light'}),
  },
  dark: {
    name: 'Night · Dark mode',
    homeTitle: 'Find your next getaway',
    heroSubtitle: 'Handpicked stays and holidays across India',
    motif: 'none',
    offerCode: 'GETAWAY10',
    tokens: tokens({primary: '#2DD4BF', secondary: '#38BDF8', accent: '#FBBF24', background: '#0B1416', surface: '#142226', surfaceAlt: '#1C2F34', textPrimary: '#ECF7F6', textSecondary: '#9DB6B8', border: '#25393E', onPrimary: '#04201D', mode: 'dark'}),
  },
};

/** Bundled fallback used on first launch with no network and no cache. version 0 = always superseded. */
export const DEFAULT_CONFIG: MobileConfig = {
  version: 0,
  schemaVersion: 1,
  activeThemeId: 'default',
  themeName: BUNDLED_THEMES.default.name,
  motif: 'none',
  theme: BUNDLED_THEMES.default.tokens,
  // stays off until the backend has stay/room inventory (matches MobileSeed.java)
  flags: {stays: false, packages: true, wishlist: true, offers: true, search: true, booking: true},
  titles: {
    home: 'Find your next getaway',
    explore: 'Discover',
    wishlist: 'Saved',
    bookings: 'My trips',
    profile: 'Your account',
  },
  tabs: [
    {id: 'tab-home', label: 'Home', icon: 'home', screen: 'home', enabled: true, order: 1},
    {id: 'tab-explore', label: 'Explore', icon: 'compass', screen: 'explore', enabled: true, order: 2},
    {id: 'tab-wishlist', label: 'Saved', icon: 'heart', screen: 'wishlist', enabled: true, order: 3},
    {id: 'tab-trips', label: 'Trips', icon: 'luggage', screen: 'trips', enabled: true, order: 4},
    {id: 'tab-profile', label: 'Account', icon: 'user', screen: 'profile', enabled: true, order: 5},
  ],
  sections: [
    {
      id: 'hero-main',
      type: 'hero_banner',
      enabled: true,
      order: 1,
      title: 'Find your next getaway',
      subtitle: 'Handpicked stays and holidays across India',
      background: {kind: 'gradient', value: ['#0F766E', '#0E7490']},
      cta: {label: 'Explore trips', action: 'open_explore'},
      items: [],
    },
    {
      id: 'chips-mood',
      type: 'category_chips',
      enabled: true,
      order: 2,
      title: 'Travel by mood',
      background: {kind: 'none'},
      // "category:<name>" / "location:<name>" map to backend catalogue filters.
      items: [
        {id: 'budget', label: 'Budget', icon: 'tag', query: 'category:affordable'},
        {id: 'luxury', label: 'Luxury', icon: 'sparkles', query: 'category:luxury'},
        {id: 'couples', label: 'Couples', icon: 'heart', query: 'category:coupleFriendly'},
        {id: 'goa', label: 'Goa', icon: 'palmtree', query: 'location:Goa'},
        {id: 'kerala', label: 'Kerala', icon: 'waves', query: 'location:Kerala'},
        {id: 'ladakh', label: 'Ladakh', icon: 'mountain', query: 'location:Ladakh'},
        {id: 'kashmir', label: 'Kashmir', icon: 'snowflake', query: 'location:Kashmir'},
      ],
    },
    {
      id: 'offer-main',
      type: 'offer_strip',
      enabled: true,
      order: 3,
      title: 'Great deals on getaways',
      background: {kind: 'gradient', value: ['#F59E0B', '#F97316']},
      cta: {label: 'View offers', action: 'open_offers'},
      items: [],
    },
    {
      id: 'dest-grid',
      type: 'destination_grid',
      enabled: true,
      order: 4,
      title: 'Trending destinations',
      subtitle: 'Where India is heading this season',
      background: {kind: 'none'},
      items: [],
    },
    {
      id: 'pkg-carousel',
      type: 'package_carousel',
      enabled: true,
      order: 5,
      title: 'Holiday packages',
      subtitle: 'Stress-free itineraries',
      background: {kind: 'none'},
      cta: {label: 'See all', action: 'open_packages'},
      items: [],
    },
    {
      id: 'stay-carousel',
      type: 'stay_carousel',
      enabled: false,
      order: 6,
      title: 'Stays you will love',
      subtitle: 'Verified hotels with free cancellation',
      background: {kind: 'none'},
      cta: {label: 'See all', action: 'open_stays'},
      items: [],
    },
  ],
};
