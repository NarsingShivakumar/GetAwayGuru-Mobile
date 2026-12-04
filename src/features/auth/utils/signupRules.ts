import type {SignupInput} from '../types/auth.types';

export type FieldErrors = Partial<Record<keyof SignupInput, string>>;

/** Mirrors the backend's Signup DTO constraints so users see errors before the round trip. */
export function validateSignup(f: SignupInput): FieldErrors {
  const e: FieldErrors = {};
  if (!/^[a-zA-Z0-9_.-]{4,64}$/.test(f.username.trim())) e.username = '4–64 letters, digits, dot, dash or underscore';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Enter a valid email';
  if (!/^[0-9]{10}$/.test(f.phoneNumber)) e.phoneNumber = '10-digit mobile number';
  if (f.password.length < 8 || f.password.length > 72) e.password = '8–72 characters';
  return e;
}
