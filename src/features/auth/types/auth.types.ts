/** Authentication (/GetAwayGuru/login, /signup, /refresh, /logout). */
export type UserRole = 'USER' | 'ADMIN';

export type SignupInput = {username: string; email: string; phoneNumber: string; password: string};
export type LoginInput = Pick<SignupInput, 'username' | 'password'>;

export type AuthResponse = Pick<SignupInput, 'username'> & {
  accessToken: string;
  tokenType: string;
  /** Access-token lifetime in seconds. */
  expiresIn: number;
  role: UserRole;
  /** Unique id of this login session (shared by its access and refresh tokens). */
  sessionId: string;
  /** Opaque, rotating; each refresh returns a new one and invalidates the old. */
  refreshToken: string;
  /** Refresh-token lifetime in seconds. */
  refreshExpiresIn: number;
};

export type RefreshInput = {refreshToken: string};
