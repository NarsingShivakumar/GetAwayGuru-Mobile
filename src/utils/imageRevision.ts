import {useSyncExternalStore} from 'react';

/**
 * Bumped after an admin saves a package so photos re-download instead of showing the cached old one
 * (the image URL itself never changes).
 */
let revision = 0;
const listeners = new Set<() => void>();

export const bumpImageRevision = () => {
  revision += 1;
  listeners.forEach(l => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useImageRevision = () => useSyncExternalStore(subscribe, () => revision, () => revision);
