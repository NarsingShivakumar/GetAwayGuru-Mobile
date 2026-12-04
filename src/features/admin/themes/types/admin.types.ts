/** Admin themes and publications (/api/v1/admin/mobile). */
import type {MobileConfig, Motif, ScreenTitles, ThemeTokens} from '../../../remoteConfig/types/config.types';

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
