import { createContext, useEffect, useState } from 'react';
import { extractUtmSearch } from '../../public/waitlist-utm.js';

const storageKey = 'gigra.waitlist.utm';
let memorySearch = '';
export const WaitlistUtmContext = createContext('');

export function readWaitlistUtm(search) {
  const incoming = extractUtmSearch(search);
  if (incoming) memorySearch = incoming;
  try {
    if (incoming) window.sessionStorage.setItem(storageKey, incoming);
    else memorySearch = extractUtmSearch(window.sessionStorage.getItem(storageKey) ?? '') || memorySearch;
  } catch {
    // Storage can be unavailable in a restricted browser context.
  }
  return memorySearch;
}

export function useWaitlistUtm(enabled = true) {
  const [utm, setUtm] = useState('');
  const search = enabled && typeof window !== 'undefined' ? window.location.search : '';
  useEffect(() => {
    if (enabled) setUtm(readWaitlistUtm(search));
  }, [enabled, search]);
  return enabled ? utm : '';
}

const gigraEntry = /^\/(?:en\/)?gigra\/(?:waitlist\/)?$/;
export const isWaitlistHref = (href) => /^\/(?:en\/)?gigra\/waitlist\/$/.test(href);
export const withWaitlistUtm = (href, utm) => gigraEntry.test(href) ? href + utm : href;
