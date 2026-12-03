/**
 * Mobile configuration contract — mirrors GET /api/v1/mobile/config.
 * Stable ids and section `type`s drive rendering and routing; titles are display-only.
 * Every key list is declared once as a const tuple; types are derived from it.
 */

export const SUPPORTED_SCHEMA_VERSION = 1;

export const SECTION_TYPES = [
  'hero_banner',
  'category_chips',
  'destination_grid',
  'package_carousel',
  'stay_carousel',
  'offer_strip',
] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export const TAB_SCREENS = ['home', 'explore', 'wishlist', 'trips', 'profile'] as const;
export type TabScreen = (typeof TAB_SCREENS)[number];

/** CTA actions the app knows how to perform. Anything else is dropped. */
export const CTA_ACTIONS = [
  'open_explore',
  'open_packages',
  'open_stays',
  'open_package',
  'open_stay',
  'open_destination',
  'open_offers',
] as const;
export type CtaAction = (typeof CTA_ACTIONS)[number];

/** Festive overlay animations the app knows how to draw (backend `MobileTheme.Motif`). */
export const MOTIFS = ['none', 'sparkles', 'diya', 'fireworks', 'snowfall', 'confetti', 'colours', 'sun', 'rain'] as const;
export type Motif = (typeof MOTIFS)[number];

export const FEATURE_KEYS = ['stays', 'packages', 'wishlist', 'offers', 'search', 'booking'] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];
export type FeatureFlags = Record<FeatureKey, boolean>;

export const TITLE_KEYS = ['home', 'explore', 'wishlist', 'bookings', 'profile'] as const;
export type ScreenTitles = Record<(typeof TITLE_KEYS)[number], string>;

export const REQUIRED_COLOR_KEYS = [
  'primary', 'secondary', 'accent', 'background', 'surface', 'textPrimary', 'textSecondary', 'error', 'success',
] as const;
export const OPTIONAL_COLOR_KEYS = ['onPrimary', 'border', 'surfaceAlt'] as const;
export type RequiredColorKey = (typeof REQUIRED_COLOR_KEYS)[number];
export type OptionalColorKey = (typeof OPTIONAL_COLOR_KEYS)[number];

export type ThemeSpacing = Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number>;
export type ThemeRadius = Record<'sm' | 'md' | 'lg' | 'pill', number>;
export type TypeScale = Record<'display' | 'title' | 'heading' | 'body' | 'caption', number>;
export type ThemeTypography = TypeScale & {fontFamily?: string};

export type ThemeTokens = Record<RequiredColorKey, string> &
  Partial<Record<OptionalColorKey, string>> & {
    mode?: 'light' | 'dark';
    spacing: ThemeSpacing;
    radius: ThemeRadius;
    typography: ThemeTypography;
  };

export type SectionBackground =
  | {kind: 'color'; value: string}
  | {kind: 'gradient'; value: string[]}
  | {kind: 'image'; value: string}
  | {kind: 'none'; value?: undefined};
export type BackgroundKind = SectionBackground['kind'];

export type SectionCta = {label: string; action: CtaAction; targetId?: string};

/** Items are loosely typed; renderers pick the fields they understand. Only `id` is required. */
export type SectionItem = {id: string} & Partial<
  Record<'title' | 'subtitle' | 'label' | 'icon' | 'imageUrl' | 'code' | 'query' | 'targetId', string> & {price: number}
>;

export type HomeSection = {
  id: string;
  type: SectionType;
  enabled: boolean;
  order: number;
  title: string;
  subtitle?: string;
  background: SectionBackground;
  cta?: SectionCta;
  items: SectionItem[];
};

export type TabConfig = Pick<HomeSection, 'id' | 'enabled' | 'order'> & {
  label: string;
  icon: string;
  screen: TabScreen;
};

export type MobileConfig = {
  version: number;
  schemaVersion: number;
  activeThemeId: string;
  /** Display name of the live theme, e.g. "Diwali · Festival of Lights". */
  themeName?: string;
  motif: Motif;
  theme: ThemeTokens;
  flags: FeatureFlags;
  titles: ScreenTitles;
  tabs: TabConfig[];
  sections: HomeSection[];
};

/** Admin draft payload (PUT /api/v1/admin/mobile/config): every part optional, sections patch-only. */
export type DraftConfigInput = Partial<Pick<MobileConfig, 'activeThemeId'>> & {
  titles?: Partial<ScreenTitles>;
  flags?: Partial<FeatureFlags>;
  sections?: (Pick<HomeSection, 'id'> & Partial<Pick<HomeSection, 'enabled' | 'order' | 'title' | 'subtitle'>>)[];
};
