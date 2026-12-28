import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createGzip } from 'node:zlib';
import { createResendMailer } from './email.mjs';
import { createFirestoreStore } from './firestore.mjs';
import { securityHeaders } from './security.mjs';
import { createWaitlistHandler, sendJson, waitlistPath } from './waitlist.mjs';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'text/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
};

function cachePolicy(pathname, extension) {
  if (pathname === '/.well-known/security.txt') return 'public, max-age=3600';
  if (extension === '.html') return 'no-cache';
  if (pathname.startsWith('/fonts/') || /^\/assets\/.+-[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/i.test(pathname)) {
    return 'public, max-age=31536000, immutable';
  }
  if (/^\.(?:jpe?g|png|gif|ico|svg|webp|woff2|m4a|mp3)$/.test(extension)) return 'public, max-age=2592000';
  if (extension === '.js' || extension === '.css') return 'public, max-age=604800';
  return 'no-cache';
}

const singleByteRangePattern = /^bytes=(\d*)-(\d*)$/i;

const actionPageCsp =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self';";

const isShorthandActionPath = (pathname) =>
  /^\/(?:en\/)?gigra\/(?:confirm|unsubscribe)(?:\/(?:index\.html)?)?$/.test(pathname);

const isWaitlistActionPath = (pathname) =>
  /^\/(?:en\/)?gigra\/waitlist\/(?:confirm|unsubscribe)(?:\/(?:index\.html)?)?$/.test(pathname);

const legalDirectoryRedirects = new Map([
  ['/privacy', '/privacy.html'],
  ['/privacy/', '/privacy.html'],
  ['/terms', '/terms.html'],
  ['/terms/', '/terms.html'],
  ['/en/privacy', '/en/privacy.html'],
  ['/en/privacy/', '/en/privacy.html'],
  ['/en/terms', '/en/terms.html'],
  ['/en/terms/', '/en/terms.html'],
]);

// Known SPA routes allowed to fall back to /index.html if not prerendered.
// Action pages are intentionally excluded so they never fall back to analytics-bearing /index.html.
export const knownSpaRoutes = new Set([
  '/',
  '/en',
  '/research',
  '/en/research',
  '/enterprise',
  '/en/enterprise',
  '/gigra',
  '/gigra/features',
  '/gigra/features/ai',
  '/gigra/pricing',
  '/gigra/waitlist',
  '/gigra/release-notes',
  '/gigra/manual',
  '/gigra/privacy',
  '/gigra/terms',
  '/gigra/refund',
  '/en/gigra',
  '/en/gigra/features',
  '/en/gigra/features/ai',
  '/en/gigra/pricing',
  '/en/gigra/waitlist',
  '/en/gigra/release-notes',
  '/en/gigra/manual',
  '/en/gigra/privacy',
  '/en/gigra/terms',
  '/en/gigra/refund',
]);

function isKnownSpaRoute(pathname) {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return knownSpaRoutes.has(normalized);
}

const notFoundHtml = Buffer.from(
  '<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8" />' +
  '<meta name="viewport" content="width=device-width, initial-scale=1.0" />' +
  '<meta name="robots" content="noindex, nofollow" />' +
  '<title>404 Not Found | Dudu Technology Ltd.</title></head>' +
  '<body><main><h1>404 Not Found</h1>' +
  '<p>The requested page does not exist. <a href="/">Return to homepage</a>.</p>' +
  '</main></body></html>',
  'utf8',
);

function sendNotFound(request, response) {
  response.writeHead(404, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': notFoundHtml.length,
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  });
  return response.end(request.method === 'HEAD' ? undefined : notFoundHtml);
}

function applyActionPageHeaders(response) {
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('X-Robots-Tag', 'noindex, nofollow');
  response.setHeader('Content-Security-Policy', actionPageCsp);
}

function parseByteRange(header, size) {
  if (typeof header !== 'string') return null;
  const match = singleByteRangePattern.exec(header);
  if (!match) return null;

  const [, startText, endText] = match;
  if (startText === '' && endText === '') return null;

  const sizeBig = BigInt(size);
  if (startText === '') {
    const suffix = BigInt(endText);
    if (suffix === 0n || sizeBig === 0n) return 'unsatisfiable';
    const start = suffix >= sizeBig ? 0n : sizeBig - suffix;
    return { start: Number(start), end: size - 1 };
  }

  const start = BigInt(startText);
  if (endText === '') {
    if (start >= sizeBig) return 'unsatisfiable';
    return { start: Number(start), end: size - 1 };
  }

  const end = BigInt(endText);
  if (start > end || start >= sizeBig) return 'unsatisfiable';
  const clampedEnd = end >= sizeBig ? sizeBig - 1n : end;
  return { start: Number(start), end: Number(clampedEnd) };
}

async function streamFile(filePath, response, { start, end, gzip = false } = {}) {
  const options = start !== undefined ? { start, end } : undefined;
  const stream = createReadStream(filePath, options);
  const cleanup = () => {
    if (!stream.destroyed) stream.destroy();
  };
  stream.on('error', () => {
    cleanup();
  });
  response.once('close', cleanup);
  try {
    await (gzip ? pipeline(stream, createGzip({ level: 6 }), response) : pipeline(stream, response));
  } catch (error) {
    cleanup();
    throw error;
  } finally {
    response.off('close', cleanup);
  }
}

function acceptsGzip(header = '') {
  const codings = new Map(header.toLowerCase().split(',').map((value) => {
    const [coding, ...params] = value.split(';').map((part) => part.trim());
    const quality = params.find((part) => part.startsWith('q='));
    return [coding, quality ? Number(quality.slice(2)) : 1];
  }));
  return (codings.get('gzip') ?? codings.get('*') ?? 0) > 0;
}

async function findStaticFile(root, pathname) {
  let candidate = resolve(root, '.' + pathname);
  try {
    if ((await stat(candidate)).isDirectory()) candidate = join(candidate, 'index.html');
    const physical = await realpath(candidate);
    if (!physical.startsWith(root + sep)) return null;
    const info = await stat(physical);
    return info.isFile() ? { physical, size: info.size } : null;
  } catch (error) {
    if (['ENOENT', 'ENOTDIR'].includes(error.code)) return null;
    throw error;
  }
}

const allowedDotPaths = new Set(['/.well-known/security.txt']);

function readPath(url = '') {
  try {
    const rawPath = url.split('?')[0];
    if (allowedDotPaths.has(rawPath)) return rawPath;
    const path = decodeURIComponent(rawPath);
    if (!path.startsWith('/') || /[\\\p{Cc}]/u.test(path) ||
        path.split('/').some((part) => part.startsWith('.'))) return null;
    return path;
  } catch {
    return null;
  }
}

export function resolveProxyHops({
  proxyHops,
  env = process.env,
  logger = console,
} = {}) {
  const explicitOption = proxyHops !== undefined;
  const rawEnv = env?.TRUSTED_PROXY_HOPS;
  const hasEnv = rawEnv !== undefined && String(rawEnv).trim() !== '';
  const resolved = explicitOption ? proxyHops : Number(hasEnv ? rawEnv : 0);
  if (!Number.isSafeInteger(resolved) || resolved < 0) {
    throw new Error('Invalid TRUSTED_PROXY_HOPS');
  }
  if (!explicitOption && !hasEnv && env?.NODE_ENV === 'production') {
    logger.error(
      '[SECURITY WARNING] TRUSTED_PROXY_HOPS is not explicitly set in production (defaulting to 0). ' +
      'Behind a reverse proxy such as Cloud Run, all visitors would share a single proxy IP rate-limit bucket. ' +
      'Set TRUSTED_PROXY_HOPS explicitly (for example TRUSTED_PROXY_HOPS=1) after verifying proxy topology.',
    );
  }
  return resolved;
}

export function createSiteServer({
  distDir = fileURLToPath(new URL('../dist/', import.meta.url)),
  origin = process.env.PUBLIC_ORIGIN || 'https://www.dudustudio.monster',
  store = createFirestoreStore(),
  mailer = createResendMailer(),
  proxyHops,
  env = process.env,
  logger = console,
  allow,
} = {}) {
  const resolvedProxyHops = resolveProxyHops({ proxyHops, env, logger });
  const publicOrigin = new URL(origin).origin;
  const waitlist = createWaitlistHandler({ store, mailer, origin: publicOrigin, proxyHops: resolvedProxyHops, allow });

  return createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, async (request, response) => {
    for (const [name, value] of Object.entries(securityHeaders)) response.setHeader(name, value);
    try {
      const pathname = readPath(request.url);
      if (!pathname) return sendJson(response, 400, { error: 'invalid_path' });
      if (pathname === waitlistPath || pathname.startsWith(waitlistPath + '/')) {
        response.setHeader('Referrer-Policy', 'no-referrer');
        return await waitlist(request, response, pathname);
      }
      if (pathname === '/api' || pathname.startsWith('/api/')) {
        return sendJson(response, 404, { error: 'not_found' });
      }
      if (!['GET', 'HEAD'].includes(request.method)) {
        response.setHeader('Allow', 'GET, HEAD');
        return sendJson(response, 405, { error: 'method_not_allowed' });
      }
      if (pathname === '/health') {
        response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        return response.end(request.method === 'HEAD' ? undefined : 'ok');
      }

      // Reject shorthand confirm/unsubscribe URLs (including direct /index.html) with a strict 404.
      if (isShorthandActionPath(pathname)) {
        applyActionPageHeaders(response);
        if (request.method === 'HEAD') {
          response.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
          return response.end();
        }
        return sendJson(response, 404, { error: 'not_found' });
      }

      const root = await realpath(distDir);
      const internalNotFoundPath = resolve(root, '404.html');
      const redirectTarget = legalDirectoryRedirects.get(pathname);
      if (redirectTarget && (await findStaticFile(root, redirectTarget))) {
        response.writeHead(301, {
          Location: redirectTarget,
          'Cache-Control': 'public, max-age=3600',
        });
        return response.end();
      }

      let file = await findStaticFile(root, pathname);
      if (!file && isKnownSpaRoute(pathname)) file = await findStaticFile(root, '/index.html');
      if (!file) return sendNotFound(request, response);

      const resolvedStaticPath = '/' + relative(root, file.physical).replaceAll('\\', '/');
      // Never serve internal dist/404.html directly (covers /404.html, /404.html/, //404.html, case variants).
      if (file.physical === internalNotFoundPath || resolvedStaticPath.toLowerCase() === '/404.html') {
        return sendNotFound(request, response);
      }
      const actionPage = isWaitlistActionPath(pathname) || isWaitlistActionPath(resolvedStaticPath);
      if (actionPage) applyActionPageHeaders(response);

      const extension = extname(file.physical).toLowerCase();
      const type = mimeTypes[extension] || 'application/octet-stream';
      const cacheControl = actionPage ? 'no-store' : cachePolicy(pathname, extension);
      const compressible = file.size >= 1024 && /^(?:text\/|application\/(?:json|manifest)|image\/svg\+xml|font\/woff2)/.test(type);
      // Per RFC 9110 §14.2 and §13.1.5, ignore Range on HEAD or when If-Range is present without validators.
      const allowRange = request.method === 'GET' && !request.headers['if-range'] && !compressible;
      const byteRange = allowRange ? parseByteRange(request.headers.range, file.size) : null;

      if (byteRange === 'unsatisfiable') {
        response.writeHead(416, {
          'Content-Range': `bytes */${file.size}`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': cacheControl,
        });
        return response.end();
      }

      if (byteRange) {
        const length = byteRange.end - byteRange.start + 1;
        response.writeHead(206, {
          'Content-Type': type,
          'Content-Length': length,
          'Content-Range': `bytes ${byteRange.start}-${byteRange.end}/${file.size}`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': cacheControl,
        });
        await streamFile(file.physical, response, { start: byteRange.start, end: byteRange.end });
        return;
      }

      const gzip = compressible && acceptsGzip(request.headers['accept-encoding']);
      if (compressible) response.setHeader('Vary', 'Accept-Encoding');
      else response.setHeader('Accept-Ranges', 'bytes');
      if (gzip) response.setHeader('Content-Encoding', 'gzip');
      else response.setHeader('Content-Length', file.size);
      response.writeHead(200, {
        'Content-Type': type,
        'Cache-Control': cacheControl,
      });
      if (request.method === 'HEAD') return response.end();
      await streamFile(file.physical, response, { gzip });
    } catch {
      if (response.destroyed) return;
      console.error('Website request failed');
      if (!response.headersSent) sendJson(response, 503, { error: 'unavailable' });
      else response.destroy();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  createSiteServer().listen(Number(process.env.PORT || 8080), '0.0.0.0');
}
