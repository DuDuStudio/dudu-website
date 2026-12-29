export function matchWaitlistActionPath(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const match = /^\/+(en\/+)?gigra\/+waitlist\/+(confirm|unsubscribe)(?:\/+index\.html)?\/*$/.exec(decoded);
  return match ? { lang: match[1] ? 'en' : 'zh-TW', page: `waitlist/${match[2]}` } : null;
}
