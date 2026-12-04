import { useEffect, useState } from 'react';
import App from './App';
import Gigra from './gigra/Gigra';
import { applyMetadata, matchGigra } from './gigra/data';

export default function Router() {
  const [location, setLocation] = useState(() => window.location.pathname + window.location.hash);
  const route = matchGigra(location.split('#')[0]);
  useEffect(() => {
    const update = () => {
      if (!matchGigra(window.location.pathname)) { window.location.reload(); return; }
      setLocation(window.location.pathname + window.location.hash);
    };
    const navigate = event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || !matchGigra(url.pathname)) return;
      event.preventDefault();
      // Keep query strings intact; locale switching is encoded in the link itself.
      window.history.pushState(null, '', url.pathname + url.search + url.hash);
      update();
    };
    window.addEventListener('popstate', update);
    document.addEventListener('click', navigate);
    return () => { window.removeEventListener('popstate', update); document.removeEventListener('click', navigate); };
  }, []);
  const lang = route?.lang;
  const page = route?.page;
  useEffect(() => {
    if (!lang) return;
    applyMetadata(lang, page);
    const frame = requestAnimationFrame(() => {
      const hash = window.location.hash;
      if (hash) {
        let id;
        try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
        const target = document.getElementById(id);
        target?.scrollIntoView();
        if (id === 'gigra-main') target?.focus({ preventScroll: true });
      } else {
        window.scrollTo(0, 0);
        document.getElementById('gigra-main')?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [lang, page, location]);
  return route ? <Gigra key={location} {...route} /> : <App />;
}
