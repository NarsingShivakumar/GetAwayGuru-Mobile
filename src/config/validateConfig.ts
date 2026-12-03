import {DEFAULT_CONFIG} from './defaultConfig';
import {
  CTA_ACTIONS,
  FEATURE_KEYS,
  MOTIFS,
  OPTIONAL_COLOR_KEYS,
  REQUIRED_COLOR_KEYS,
  SECTION_TYPES,
  TITLE_KEYS,
  SUPPORTED_SCHEMA_VERSION,
  TAB_SCREENS,
  type CtaAction,
  type HomeSection,
  type Motif,
  type MobileConfig,
  type SectionBackground,
  type SectionItem,
  type SectionType,
  type TabConfig,
  type TabScreen,
  type ThemeTokens,
  type TypeScale,
} from './types';

/** Icons the app ships. Unknown backend icon names fall back to FALLBACK_ICON. */
export const ICON_NAMES = [
  'home', 'compass', 'heart', 'luggage', 'user', 'search', 'palmtree', 'mountain', 'users',
  'tent', 'calendar', 'hotel', 'plane', 'sparkles', 'tag', 'gift', 'map-pin', 'star', 'sun',
  'snowflake', 'waves', 'landmark', 'ticket', 'circle',
] as const;
export type IconName = (typeof ICON_NAMES)[number];
export const FALLBACK_ICON: IconName = 'circle';

export type ValidationResult =
  | {ok: true; config: MobileConfig; warnings: string[]}
  | {ok: false; error: string};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const COLOR_RE = /^(#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*(0|1|0?\.\d+)\s*)?\))$/i;
export const isColor = (v: unknown): v is string => isStr(v) && COLOR_RE.test(v.trim());

/** Only http(s) or server-relative paths; never data:, javascript:, file:, etc. */
export const isSafeUrl = (v: unknown): v is string =>
  isStr(v) && v.length <= 2048 && (/^https?:\/\/[^\s]+$/i.test(v) || /^\/[^\s/][^\s]*$/.test(v));

const text = (v: unknown, max = 120): string | undefined => {
  if (!isStr(v)) return undefined;
  const t = v.trim();
  return t.length ? t.slice(0, max) : undefined;
};

export const isIconName = (v: unknown): v is IconName => isStr(v) && (ICON_NAMES as readonly string[]).includes(v);
const isSectionType = (v: unknown): v is SectionType => isStr(v) && (SECTION_TYPES as readonly string[]).includes(v);
const isTabScreen = (v: unknown): v is TabScreen => isStr(v) && (TAB_SCREENS as readonly string[]).includes(v);
const isCtaAction = (v: unknown): v is CtaAction => isStr(v) && (CTA_ACTIONS as readonly string[]).includes(v);
export const isMotif = (v: unknown): v is Motif => isStr(v) && (MOTIFS as readonly string[]).includes(v);

function validateTheme(raw: unknown): ThemeTokens | string {
  if (!isObj(raw)) return 'theme missing';
  const base = DEFAULT_CONFIG.theme;
  const out: ThemeTokens = {...base, onPrimary: undefined, border: undefined, surfaceAlt: undefined, mode: undefined};
  for (const key of REQUIRED_COLOR_KEYS) {
    if (!isColor(raw[key])) return `theme.${key} is not a valid colour`;
    out[key] = (raw[key] as string).trim();
  }
  for (const key of OPTIONAL_COLOR_KEYS) {
    if (isColor(raw[key])) out[key] = (raw[key] as string).trim();
  }
  if (raw.mode === 'dark' || raw.mode === 'light') out.mode = raw.mode;

  const numGroup = <T extends Record<string, number>>(group: unknown, fallback: T, min: number, max: number): T => {
    const res = {...fallback};
    if (isObj(group)) {
      for (const k of Object.keys(fallback) as (keyof T)[]) {
        const v = group[k as string];
        if (isNum(v) && v >= min && v <= max) res[k] = v as T[keyof T];
      }
    }
    return res;
  };
  out.spacing = numGroup(raw.spacing, base.spacing, 0, 64);
  out.radius = numGroup(raw.radius, base.radius, 0, 999);
  const {fontFamily: _ignored, ...sizes}: TypeScale & Pick<ThemeTokens['typography'], 'fontFamily'> = base.typography;
  out.typography = {...numGroup(raw.typography, sizes, 9, 48)};
  if (isObj(raw.typography) && isStr(raw.typography.fontFamily) && /^[\w\- ]{1,40}$/.test(raw.typography.fontFamily)) {
    out.typography.fontFamily = raw.typography.fontFamily;
  }
  return out;
}

function validateBackground(raw: unknown): SectionBackground {
  if (!isObj(raw)) return {kind: 'none'};
  switch (raw.kind) {
    case 'color':
      return isColor(raw.value) ? {kind: 'color', value: raw.value} : {kind: 'none'};
    case 'gradient': {
      const stops = Array.isArray(raw.value)
        ? raw.value
        : isStr(raw.value) ? raw.value.split(',').map(s => s.trim()) : [];
      const valid = stops.filter(isColor).slice(0, 4);
      return valid.length >= 2 ? {kind: 'gradient', value: valid} : {kind: 'none'};
    }
    case 'image':
      return isSafeUrl(raw.value) ? {kind: 'image', value: raw.value} : {kind: 'none'};
    default:
      return {kind: 'none'};
  }
}

function validateItem(raw: unknown): SectionItem | null {
  if (!isObj(raw)) return null;
  const id = text(raw.id, 64) ?? (isNum(raw.id) ? String(raw.id) : undefined);
  if (!id) return null;
  const item: SectionItem = {id};
  const t = text(raw.title); if (t) item.title = t;
  const s = text(raw.subtitle, 200); if (s) item.subtitle = s;
  const l = text(raw.label, 40); if (l) item.label = l;
  if (isStr(raw.icon)) item.icon = isIconName(raw.icon) ? raw.icon : FALLBACK_ICON;
  if (isSafeUrl(raw.imageUrl)) item.imageUrl = raw.imageUrl;
  if (isNum(raw.price) && raw.price > 0) item.price = raw.price;
  const c = text(raw.code, 32); if (c) item.code = c;
  const q = text(raw.query, 80); if (q) item.query = q;
  const target = text(raw.targetId, 64) ?? (isNum(raw.targetId) ? String(raw.targetId) : undefined);
  if (target) item.targetId = target;
  return item;
}

function validateSections(raw: unknown, warnings: string[]): HomeSection[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: HomeSection[] = [];
  raw.forEach((s, index) => {
    if (!isObj(s)) return;
    if (!isSectionType(s.type)) {
      warnings.push(`ignored unknown section type "${String(s.type)}"`);
      return;
    }
    const id = text(s.id, 64);
    if (!id || seen.has(id)) {
      warnings.push(`ignored section with missing/duplicate id at ${index}`);
      return;
    }
    seen.add(id);
    let cta: HomeSection['cta'];
    if (isObj(s.cta)) {
      const label = text(s.cta.label, 30);
      if (label && isCtaAction(s.cta.action)) {
        cta = {label, action: s.cta.action};
        const target = text(s.cta.targetId, 64) ?? (isNum(s.cta.targetId) ? String(s.cta.targetId) : undefined);
        if (target) cta.targetId = target;
      } else {
        warnings.push(`dropped unsupported CTA on section ${id}`);
      }
    }
    out.push({
      id,
      type: s.type,
      enabled: s.enabled !== false,
      order: isNum(s.order) ? s.order : index,
      title: text(s.title) ?? '',
      subtitle: text(s.subtitle, 200),
      background: validateBackground(s.background),
      cta,
      items: Array.isArray(s.items)
        ? s.items.map(validateItem).filter((x): x is SectionItem => x !== null).slice(0, 30)
        : [],
    });
  });
  return out.sort((a, b) => a.order - b.order);
}

function validateTabs(raw: unknown, warnings: string[]): TabConfig[] {
  const out: TabConfig[] = [];
  const seen = new Set<TabScreen>();
  if (Array.isArray(raw)) {
    raw.forEach((t, index) => {
      if (!isObj(t) || !isTabScreen(t.screen)) {
        warnings.push(`ignored tab with unsupported screen at ${index}`);
        return;
      }
      if (seen.has(t.screen)) return;
      seen.add(t.screen);
      out.push({
        id: text(t.id, 64) ?? `tab-${t.screen}`,
        label: text(t.label, 20) ?? t.screen,
        icon: isIconName(t.icon) ? t.icon : FALLBACK_ICON,
        screen: t.screen,
        // Home can never be switched off — it is the safe fallback route.
        enabled: t.screen === 'home' ? true : t.enabled !== false,
        order: isNum(t.order) ? t.order : index,
      });
    });
  }
  if (!seen.has('home')) {
    out.unshift({...DEFAULT_CONFIG.tabs[0], order: -1});
    warnings.push('home tab missing; restored');
  }
  return out.sort((a, b) => a.order - b.order);
}

/** Validates and normalises an untrusted payload. Never throws. */
export function validateConfig(raw: unknown): ValidationResult {
  try {
    if (!isObj(raw)) return {ok: false, error: 'config is not an object'};
    if (!isNum(raw.version) || !Number.isInteger(raw.version) || raw.version < 0) {
      return {ok: false, error: 'invalid version'};
    }
    if (raw.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
      return {ok: false, error: `unsupported schemaVersion ${String(raw.schemaVersion)}`};
    }
    const theme = validateTheme(raw.theme);
    if (typeof theme === 'string') return {ok: false, error: theme};

    const warnings: string[] = [];
    const flags = {...DEFAULT_CONFIG.flags};
    if (isObj(raw.flags)) {
      for (const k of FEATURE_KEYS) {
        if (typeof raw.flags[k] === 'boolean') flags[k] = raw.flags[k] as boolean;
      }
    }
    const titles = {...DEFAULT_CONFIG.titles};
    if (isObj(raw.titles)) {
      for (const k of TITLE_KEYS) {
        const t = text(raw.titles[k], 60);
        if (t) titles[k] = t;
      }
    }
    return {
      ok: true,
      warnings,
      config: {
        version: raw.version,
        schemaVersion: SUPPORTED_SCHEMA_VERSION,
        activeThemeId: text(raw.activeThemeId, 40) ?? 'custom',
        themeName: text(raw.themeName, 60),
        motif: isMotif(raw.motif) ? raw.motif : 'none', // unknown motif → no animation, never an error
        theme,
        flags,
        titles,
        tabs: validateTabs(raw.tabs, warnings),
        sections: validateSections(raw.sections, warnings),
      },
    };
  } catch (e) {
    return {ok: false, error: `config validation crashed: ${String(e)}`};
  }
}

/** Sections that should be on screen after enabled + feature-flag filtering. */
export function visibleSections(config: MobileConfig): HomeSection[] {
  const {flags} = config;
  return config.sections.filter(s => {
    if (!s.enabled) return false;
    if (s.type === 'package_carousel') return flags.packages;
    if (s.type === 'stay_carousel') return flags.stays;
    if (s.type === 'offer_strip') return flags.offers;
    if (s.type === 'destination_grid') return flags.packages || flags.stays;
    return true;
  });
}

/** Tabs that should be on screen after enabled + feature-flag filtering. Home always survives. */
export function visibleTabs(config: MobileConfig): TabConfig[] {
  const {flags} = config;
  return config.tabs.filter(t => {
    if (t.screen === 'home') return true;
    if (!t.enabled) return false;
    if (t.screen === 'wishlist') return flags.wishlist;
    if (t.screen === 'explore') return flags.search || flags.packages || flags.stays;
    // Trips stays visible even when booking is paused, so past bookings remain reachable.
    return true;
  });
}

/** Should an incoming config replace the current one? */
export function shouldApply(current: MobileConfig, incoming: MobileConfig): boolean {
  return incoming.version > current.version || (incoming.version === current.version && current.version === 0);
}
