/** Admin image URLs are protected; they need the bearer token. */
export const imageNeedsAuth = (url: string | undefined | null): boolean => !!url && url.includes('/admin/');
