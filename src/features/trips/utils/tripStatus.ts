import type {Booking, TripsFilter} from '../../booking/types/booking.types';
import type {AppTheme} from '../../../theme/buildTheme';
import {todayIso} from '../../../shared/utils/dates';

/** Tabs are derived from the backend status + travel date (single list endpoint). */
export function tripBucket(b: Booking, today = todayIso()): TripsFilter {
  if (b.status === 'CANCELLED' || b.status === 'PAYMENT_FAILED') return 'cancelled';
  if (b.status === 'CONFIRMED' && b.travelDate < today) return 'completed';
  return 'upcoming';
}

export const imageFor = (b: Pick<Booking, 'packageId'>) => `/GetAwayGuru/packages/${b.packageId}/image`;

export function statusStyle(b: Booking, theme: AppTheme): Record<'label' | 'fg' | 'bg', string> {
  const bucket = tripBucket(b);
  if (b.status === 'PENDING_PAYMENT') return {label: 'Payment pending', fg: theme.colors.textPrimary, bg: theme.colors.accentSoft};
  if (b.status === 'PAYMENT_FAILED') return {label: 'Payment failed', fg: theme.colors.error, bg: theme.colors.errorSoft};
  if (b.status === 'CANCELLED') return {label: 'Cancelled', fg: theme.colors.error, bg: theme.colors.errorSoft};
  if (bucket === 'completed') return {label: 'Completed', fg: theme.colors.primary, bg: theme.colors.primarySoft};
  return {label: 'Upcoming', fg: theme.colors.success, bg: theme.colors.successSoft};
}
