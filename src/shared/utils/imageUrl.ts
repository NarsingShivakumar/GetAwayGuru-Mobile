/** Resolve a server-relative image path (e.g. /GetAwayGuru/packages/1/image) against the backend base URL. */
export const resolveImageUrl = (url: string | undefined | null, baseUrl: string): string | undefined => {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/')) return `${baseUrl.replace(/\/+$/, '')}${url}`;
  return undefined;
};
