import type {FetchBaseQueryError} from '@reduxjs/toolkit/query';
import type {ProblemDetail} from '../shared/types/common.types';
import {getActiveBaseUrl} from './baseQuery';

/** One normalised error shape for every failure: HTTP errors, network, timeout and bad payloads. */
export type ApiError = {
  /** HTTP status, or 0 when no response was received. */
  status: number;
  detail: string;
  code?: string;
  fields?: Record<string, string>;
};

const where = () => {
  const url = getActiveBaseUrl();
  return url ? ` (${url})` : '';
};

/** Turns whatever RTK Query rejected with (`FetchBaseQueryError`, `SerializedError`, anything) into an `ApiError`. */
export function toApiError(e: unknown): ApiError | undefined {
  if (typeof e !== 'object' || e === null) return undefined;
  const err = e as Partial<FetchBaseQueryError> & {message?: string; originalStatus?: number; error?: string; data?: unknown};

  if (typeof err.status === 'number') {
    const p = (err.data && typeof err.data === 'object' ? err.data : {}) as ProblemDetail;
    return {status: err.status, detail: p.detail || p.title || `Request failed (${err.status})`, code: p.code, fields: p.fields};
  }
  switch (err.status) {
    case 'FETCH_ERROR':
      return {status: 0, code: 'NETWORK_ERROR', detail: `Unable to connect to the server${where()}`};
    case 'TIMEOUT_ERROR':
      return {status: 0, code: 'REQUEST_TIMEOUT', detail: `The server took too long to respond${where()}`};
    case 'PARSING_ERROR':
      return {status: err.originalStatus ?? 0, code: 'INVALID_RESPONSE', detail: 'Server returned an unexpected response'};
    case 'CUSTOM_ERROR':
      return {status: 0, detail: err.error ?? 'Something went wrong'};
    default:
      // SerializedError from a thrown exception.
      return typeof err.message === 'string' ? {status: 0, detail: err.message} : undefined;
  }
}

/** True when the error can be read as an `ApiError`. Use `toApiError` when you need its fields. */
export const isApiError = (e: unknown): boolean => toApiError(e) !== undefined;

export const errorMessage = (e: unknown, fallback = 'Something went wrong'): string => toApiError(e)?.detail ?? fallback;
