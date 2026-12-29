// Public campaign labels shared by analytics, browser navigation and the signup API.
const values = {
  utm_source: ['threads', 'newsletter', 'instagram', 'facebook', 'youtube', 'reddit', 'google', 'discord', 'dudustudio', 'website'],
  utm_medium: ['social', 'email', 'organic', 'referral', 'cpc', 'paid_social', 'qr'],
  utm_campaign: ['launch', 'gigra_launch', 'gigra_waitlist', 'gigra_beta', 'gigra_preview'],
  utm_content: ['link', 'hero', 'hero_cta', 'nav', 'footer', 'research', 'architecture', 'post', 'bio'],
  utm_term: ['daw', 'mac_daw', 'ai_daw', 'music_production'],
};

export const cohortUtmKeys = Object.freeze(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']);
export const utmKeys = Object.freeze([...cohortUtmKeys, 'utm_term']);

export function isActiveUtmLabel(key, value) {
  return Object.hasOwn(values, key) && values[key].includes(value);
}

export function sanitizeUtm(input) {
  const sanitized = {};
  for (const key of utmKeys) {
    const value = input[key];
    if (typeof value !== 'string' || value.length > 64) continue;
    const normalized = value.trim().toLowerCase();
    if (isActiveUtmLabel(key, normalized)) sanitized[key] = normalized;
  }
  return sanitized;
}

export function extractUtmSearch(search = '') {
  const params = new URLSearchParams(search);
  const input = Object.fromEntries(utmKeys.map((key) => [key, params.get(key)]));
  const query = new URLSearchParams(sanitizeUtm(input)).toString();
  return query ? `?${query}` : '';
}
