import type {DiscountInput} from '../../../offers/types/offers.types';
import {BUNDLED_THEMES} from '../../../remoteConfig/constants/defaultConfig';
import {addDays, istStart, todayIso} from '../../../../shared/utils/dates';

export type DiscountTemplate = 'diwali' | 'christmas' | 'new-year' | 'holi' | 'anniversary' | 'flash' | 'custom';

const year = () => new Date().getFullYear();
const window = (themeId: string) => ({startsAt: BUNDLED_THEMES[themeId]?.startsAt ?? null, endsAt: BUNDLED_THEMES[themeId]?.endsAt ?? null});
const base: DiscountInput = {
  code: null,
  name: '',
  description: null,
  occasion: 'GENERAL',
  type: 'PERCENT',
  value: 10,
  maxDiscount: null,
  minOrderAmount: null,
  scope: 'ALL',
  scopeValue: null,
  startsAt: null,
  endsAt: null,
  usageLimit: null,
  perUserLimit: 1,
  active: true,
};

/** One-tap starting points for festive and anniversary offers. Everything stays editable. */
export const TEMPLATES: Record<DiscountTemplate, {label: string; build: () => DiscountInput}> = {
  diwali: {
    label: '🪔 Diwali',
    build: () => ({...base, code: `DIWALI${year() % 100}`, name: 'Diwali dhamaka', description: 'Festive savings on family holidays', occasion: 'FESTIVAL', value: 20, maxDiscount: 5000, minOrderAmount: 15000, usageLimit: 2000, ...window('diwali')}),
  },
  christmas: {
    label: '🎄 Christmas',
    build: () => ({...base, code: 'XMAS2500', name: 'Christmas cheer', description: 'Flat savings on winter holidays', occasion: 'FESTIVAL', type: 'FLAT', value: 2500, minOrderAmount: 20000, usageLimit: 500, ...window('christmas')}),
  },
  'new-year': {
    label: '🎆 New Year',
    build: () => ({...base, code: 'NEWYEAR15', name: 'New Year countdown', description: 'Ring in the New Year somewhere new', occasion: 'FESTIVAL', value: 15, maxDiscount: 4000, minOrderAmount: 10000, ...window('new-year')}),
  },
  holi: {
    label: '🌈 Holi',
    build: () => ({...base, code: 'HOLI15', name: 'Holi hai!', description: 'Colourful long-weekend deals', occasion: 'FESTIVAL', value: 15, maxDiscount: 3000, minOrderAmount: 8000, ...window('holi')}),
  },
  anniversary: {
    label: '🎂 Anniversary',
    build: () => ({
      ...base,
      code: 'ANNIV12',
      name: 'Anniversary thank-you',
      description: 'Thank you for travelling with us',
      occasion: 'ANNIVERSARY',
      value: 12,
      maxDiscount: 3000,
      minOrderAmount: 5000,
      startsAt: istStart(addDays(todayIso(), 1)),
      endsAt: istStart(addDays(todayIso(), 8)),
    }),
  },
  flash: {
    label: '⚡ Flash sale',
    build: () => ({...base, name: '24-hour flash sale', description: 'Applied automatically for one day', occasion: 'FLASH', value: 10, maxDiscount: 2000, perUserLimit: null, startsAt: istStart(todayIso()), endsAt: istStart(addDays(todayIso(), 1))}),
  },
  custom: {label: '＋ Custom', build: () => ({...base, name: '', perUserLimit: null})},
};
