import {Platform} from 'react-native';

/**
 * Backend base URL default. Change it at runtime under Account → Developer (persisted, non-sensitive).
 * There is no mock mode: every response comes from the Spring Boot backend. Demo failures are
 * configured server-side (SIMULATE_BOOKING env), never in the app.
 */
export const DEFAULT_API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:8080', // Android emulator → host machine
  default: 'http://localhost:8080',
});

export const REQUEST_TIMEOUT_MS = 12_000;
export const UPLOAD_TIMEOUT_MS = 60_000;

/** Backend routes (existing /GetAwayGuru routes + /api/v1 mobile additions). */
export const ROUTES = {
  login: '/GetAwayGuru/login',
  signup: '/GetAwayGuru/signup',
  packages: '/GetAwayGuru/packages',
  destinations: '/GetAwayGuru/destinations',
  bookings: '/GetAwayGuru/bookings',
  config: '/api/v1/mobile/config',
  adminPackages: '/GetAwayGuru/admin/packages',
  offers: '/api/v1/offers',
  pricePreview: '/api/v1/offers/preview',
} as const;
