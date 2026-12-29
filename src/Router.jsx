import { matchWaitlistActionPath } from './gigra/waitlistActionPath.js';
import { useEffect, useState } from 'react';
import App from './App';
import Gigra from './gigra/Gigra';
import {
  applyCompanyMetadata,
  matchCompany,
  resolveLegacyCompanyHash,
} from './data/companyContent';
import {
  applyMetadata as applyGigraMetadata,
  isKnownGigraPath,
  isWaitlistAction,
  matchGigra,
  pathFor as gigraPathFor,
  resolveWaitlistActionToken,
} from './gigra/data';

function resolveRoute(pathname) {
  const gigra = matchGigra(pathname);
  if (gigra) return { kind: 'gigra', ...gigra };
  const company = matchCompany(pathname);
  if (company) return { kind: 'company', ...company };
  return { kind: 'company', lang: 'zh-TW', page: 'home', path: '/' };
}

function isSpaManagedPath(pathname) {
  return Boolean(isKnownGigraPath(pathname) || matchCompany(pathname));
}

function initialLocation() {
  const mapped = resolveLegacyCompanyHash(window.location.pathname, window.location.hash);
  if (mapped) {
    window.history.replaceState(null, '', mapped);
    return mapped;
  }
  return window.location.pathname + window.location.search + window.location.hash;
}

export default function Router() {
  const [location, setLocation] = useState(initialLocation);
  const pathname = location.split(/[?#]/)[0];
  const route = resolveRoute(pathname);

  useEffect(() => {
    const update = () => {
      const mapped = resolveLegacyCompanyHash(window.location.pathname, window.location.hash);
      if (mapped) {
        window.history.replaceState(null, '', mapped);
        setLocation(mapped);
        return;
      }
      if (!isSpaManagedPath(window.location.pathname)) {
        window.location.reload();
        return;
      }
      setLocation(window.location.pathname + window.location.search + window.location.hash);
    };

    const navigate = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link = event.target.closest('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) {
        return;
      }
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || !isSpaManagedPath(url.pathname)) {
        return;
      }
      if (matchWaitlistActionPath(window.location.pathname) || matchWaitlistActionPath(url.pathname)) return;

      const legacyTarget = resolveLegacyCompanyHash(url.pathname, url.hash);
      if (legacyTarget) {
        event.preventDefault();
        window.history.pushState(null, '', legacyTarget);
        setLocation(legacyTarget);
        return;
      }

      // Let same-page hash jumps work natively without breaking smooth scrolling.
      if (url.pathname === window.location.pathname && url.hash) {
        return;
      }
      event.preventDefault();
      window.history.pushState(null, '', url.pathname + url.search + url.hash);
      update();
    };

    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    document.addEventListener('click', navigate);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', update);
      document.removeEventListener('click', navigate);
    };
  }, []);

  const routeKey =
    route.kind === 'gigra'
      ? `gigra:${route.lang}:${route.page}`
      : `company:${route.lang}:${route.page}`;

  const actionPage = route.kind === 'gigra' && isWaitlistAction(route.page);
  const actionToken = actionPage
    ? resolveWaitlistActionToken(pathname, window.location.search, window.location.hash)
    : undefined;

  useEffect(() => {
    if (actionPage) {
      const canonical = gigraPathFor(route.lang, route.page);
      if (pathname !== canonical) {
        window.history.replaceState(null, '', canonical + window.location.search + window.location.hash);
      }
    }
    if (route.kind === 'gigra') {
      applyGigraMetadata(route.lang, route.page);
    } else {
      applyCompanyMetadata(route.lang, route.page);
    }

    const frame = requestAnimationFrame(() => {
      const hash = window.location.hash;
      if (hash && !hash.startsWith('#token=')) {
        let id;
        try {
          id = decodeURIComponent(hash.slice(1));
        } catch {
          return;
        }
        const target = document.getElementById(id);
        target?.scrollIntoView();
        if (id === 'gigra-main' || id === 'main-content') {
          target?.focus({ preventScroll: true });
        }
      } else {
        window.scrollTo(0, 0);
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [routeKey, location, pathname, actionPage, route.kind, route.lang, route.page]);

  if (route.kind === 'gigra') {
    return <Gigra key={routeKey} lang={route.lang} page={route.page} actionToken={actionToken} />;
  }
  return <App key={routeKey} lang={route.lang} page={route.page} />;
}
