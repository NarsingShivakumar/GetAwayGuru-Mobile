import { REQUEST_TIMEOUT_MS } from '../config/env';

/** Photo uploads (multipart) get a longer window than JSON calls. */
const UPLOAD_TIMEOUT_MS = 60_000;
import type { SettingsState } from '../app/settingsSlice';

export type RawRequest = {
  url: string;
  method?: string;
  params?: Record<string, unknown>;
  body?: unknown;
  headers?: Record<string, string>;
};

export type RawResponse = {
  status: number;
  data: unknown;
  etag?: string | null;
};

export type HttpContext = Pick<SettingsState, 'baseUrl'> & {
  token?: string;
};

const buildQuery = (params?: Record<string, unknown>) => {
  if (!params) return '';

  const parts = Object.entries(params)
    .filter(
      ([, v]) =>
        v !== undefined &&
        v !== null &&
        v !== '' &&
        !(Array.isArray(v) && v.length === 0),
    )
    .map(
      ([k, v]) =>
        `${encodeURIComponent(k)}=${encodeURIComponent(
          Array.isArray(v) ? v.join(',') : String(v),
        )}`,
    );

  return parts.length ? `?${parts.join('&')}` : '';
};

export async function requestRaw(
  req: RawRequest,
  ctx: HttpContext,
): Promise<RawResponse> {
  const controller = new AbortController();
  const startTime = Date.now();

  let stage = 'INITIALIZATION';
  let url = '';
  let method = 'GET';

  const isForm = typeof FormData !== 'undefined' && req.body instanceof FormData;
  const timeoutMs = isForm ? UPLOAD_TIMEOUT_MS : REQUEST_TIMEOUT_MS;

  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const baseUrl = ctx.baseUrl.trim().replace(/\/+$/, '');

    const endpoint = req.url.startsWith('/')
      ? req.url
      : `/${req.url}`;

    const query = buildQuery(req.params);

    url = `${baseUrl}${endpoint}${query}`;
    method = (req.method ?? 'GET').toUpperCase();

    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(req.headers ?? {}),
    };

    if (ctx.token) {
      headers.Authorization = `Bearer ${ctx.token}`;
    }

    const hasBody = req.body !== undefined;

    // Multipart: do not set Content-Type; React Native adds it with the boundary.
    if (hasBody && !isForm) {
      headers['Content-Type'] = 'application/json';
    }

    const body = hasBody
      ? isForm
        ? (req.body as FormData)
        : JSON.stringify(req.body)
      : undefined;

    if (__DEV__) {
      console.log('[HTTP REQUEST]', {
        method,
        baseUrl,
        endpoint: endpoint.split('?')[0],
        url: url.split('?')[0],
        timeout: timeoutMs,
        multipart: isForm,
        authenticated: Boolean(ctx.token),
      });
    }

    // Stage 1: Connect and receive response headers.
    stage = 'FETCH';

    const response = await fetch(url, {
      method,
      headers,
      body,
      signal: controller.signal,
    });

    if (__DEV__) {
      console.log('[HTTP CONNECTED]', {
        url: url.split('?')[0],
        status: response.status,
        duration: Date.now() - startTime,
      });
    }

    // Stage 2: Read response body.
    stage = 'READ_RESPONSE';

    const textBody =
      response.status === 204 || response.status === 304
        ? ''
        : await response.text();

    if (__DEV__) {
      console.log('[HTTP BODY RECEIVED]', {
        status: response.status,
        characters: textBody.length,
        duration: Date.now() - startTime,
      });
    }

    // Stage 3: Parse JSON.
    stage = 'PARSE_JSON';

    let data: unknown = null;

    if (textBody) {
      try {
        data = JSON.parse(textBody);
      } catch {
        return {
          status: response.ok ? 0 : response.status,
          data: {
            code: 'INVALID_RESPONSE',
            detail: 'Server returned an unexpected response',
          },
        };
      }
    }

    if (__DEV__) {
      console.log('[HTTP SUCCESS]', {
        method,
        url: url.split('?')[0],
        status: response.status,
        duration: `${Date.now() - startTime}ms`,
      });
    }

    return {
      status: response.status,
      data,
      etag: response.headers.get('ETag'),
    };
  } catch (error) {
    const aborted =
      controller.signal.aborted ||
      (error as Error)?.name === 'AbortError';

    if (__DEV__) {
      console.log('[HTTP ERROR]', {
        method,
        url: url.split('?')[0],
        stage,
        errorName: (error as Error)?.name,
        errorMessage: (error as Error)?.message,
        aborted,
        duration: `${Date.now() - startTime}ms`,
      });
    }

    return {
      status: 0,
      data: {
        code: aborted ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
        detail: aborted
          ? 'The server took too long to respond'
          : 'Unable to connect to the server',
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Resolve server-relative image paths. */
export const resolveImageUrl = (
  url: string | undefined | null,
  baseUrl: string,
): string | undefined => {
  if (!url) return undefined;

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  if (url.startsWith('/')) {
    return `${baseUrl.replace(/\/+$/, '')}${url}`;
  }

  return undefined;
};
