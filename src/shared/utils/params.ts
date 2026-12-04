/** Drops empty query parameters (undefined, null, '', NaN, []) so the backend only sees real filters. */
export function compactParams<T extends Record<string, unknown>>(params: T | undefined): Partial<T> | undefined {
  if (!params) return undefined;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '' || (typeof v === 'number' && Number.isNaN(v)) || (Array.isArray(v) && v.length === 0)) continue;
    out[k] = Array.isArray(v) ? v.join(',') : v;
  }
  return out as Partial<T>;
}
