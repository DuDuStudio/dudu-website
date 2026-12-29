import { isKnownGigraPath, isWaitlistAction, matchGigra, pathFor } from './data.js';
import { matchCompany } from '../data/companyContent.js';

const placements = ['hero', 'nav', 'footer', 'page_end', 'pricing', 'research_lab', 'architecture'];

export function trackWaitlistCta(locale, placement) {
  if (!placements.includes(placement)) return;
  const { pathname, origin } = window.location;
  const gigra = matchGigra(pathname);
  if (isWaitlistAction(gigra?.page)) return;
  const path = gigra && isKnownGigraPath(pathname)
    ? pathFor(gigra.lang, gigra.page)
    : matchCompany(pathname)?.path ?? '/';
  window.plausible?.('Waitlist CTA Click', {
    url: origin + path,
    props: { locale: locale === 'en' ? 'en' : 'zh-TW', placement },
  });
}
