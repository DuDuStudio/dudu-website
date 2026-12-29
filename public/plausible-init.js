import { init } from './vendor/plausible-tracker.js';
import { extractUtmSearch } from './waitlist-utm.js';

init({
  domain: 'dudustudio.monster',
  formSubmissions: false,
  fileDownloads: false,
  outboundLinks: false,
  transformRequest(event) {
    const url = new URL(event.u, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    return { ...event, u: url.origin + url.pathname + extractUtmSearch(url.search), r: null };
  },
});
