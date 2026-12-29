import { cohortUtmKeys, isActiveUtmLabel, sanitizeUtm } from '../public/waitlist-utm.js';
import { isToken } from './security.mjs';

export const cohortCollection = 'waitlist_cohort_daily';
export const missingUtm = '(none)';

// Keep retired public labels available for historical reporting only.
const retiredUtmLabels = {
  utm_campaign: ['retired_synthetic_campaign'],
};

export function historicalDimensions(date, locale, utm) {
  const dimensions = { date, locale };
  for (const key of cohortUtmKeys) {
    const value = utm[key];
    const registered = isActiveUtmLabel(key, value) || retiredUtmLabels[key]?.includes(value);
    dimensions[key] = registered && !isToken(value) ? value : missingUtm;
  }
  return dimensions;
}

export function cohortDimensions(date, locale, utm) {
  return historicalDimensions(date, locale === 'en' ? 'en' : 'zh-TW', sanitizeUtm(utm));
}

export const cohortKey = ({ date, locale, ...utm }) =>
  [date, locale, ...cohortUtmKeys.map((key) => utm[key])].join('|');
