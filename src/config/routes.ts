/** Backend routes (existing /GetAwayGuru routes + /api/v1 mobile additions). */
export const ROUTES = {
  login: '/GetAwayGuru/login',
  signup: '/GetAwayGuru/signup',
  refresh: '/GetAwayGuru/refresh',
  logout: '/GetAwayGuru/logout',
  packages: '/GetAwayGuru/packages',
  destinations: '/GetAwayGuru/destinations',
  bookings: '/GetAwayGuru/bookings',
  config: '/api/v1/mobile/config',
  adminPackages: '/GetAwayGuru/admin/packages',
  offers: '/api/v1/offers',
  pricePreview: '/api/v1/offers/preview',
} as const;

/** Calls that never carry a bearer token and never trigger a token refresh. */
export const AUTH_ROUTES: readonly string[] = [ROUTES.login, ROUTES.signup, ROUTES.refresh, ROUTES.logout];
