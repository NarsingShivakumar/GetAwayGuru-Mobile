/** Canonical form of a server address (no spaces, no trailing slash) so two spellings of one server compare equal. */
export const normalizeBaseUrl = (url: string): string => url.trim().replace(/\/+$/, '');
