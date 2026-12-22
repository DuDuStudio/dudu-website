import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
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
};

function cachePolicy(pathname, extension) {
  if (extension === '.html') return 'no-cache';
  if (pathname.startsWith('/fonts/') || /^\/assets\/.+-[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/i.test(pathname)) {
    return 'public, max-age=31536000, immutable';
  }
  if (/^\.(?:jpe?g|png|gif|ico|svg|webp|woff2)$/.test(extension)) return 'public, max-age=2592000';
  if (extension === '.js' || extension === '.css') return 'public, max-age=604800';
  return 'no-cache';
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

function readPath(url = '') {
  try {
    const path = decodeURIComponent(url.split('?')[0]);
    if (!path.startsWith('/') || /[\\\p{Cc}]/u.test(path) ||
        path.split('/').some((part) => part.startsWith('.'))) return null;
    return path;
  } catch {
    return null;
  }
}

export function createSiteServer({
  distDir = fileURLToPath(new URL('../dist/', import.meta.url)),
  origin = process.env.PUBLIC_ORIGIN || 'https://www.dudustudio.monster',
  store = createFirestoreStore(),
  mailer = createResendMailer(),
  proxyHops = Number(process.env.TRUSTED_PROXY_HOPS ?? 0),
  allow,
} = {}) {
  if (!Number.isSafeInteger(proxyHops) || proxyHops < 0) throw new Error('Invalid TRUSTED_PROXY_HOPS');
  const publicOrigin = new URL(origin).origin;
  const waitlist = createWaitlistHandler({ store, mailer, origin: publicOrigin, proxyHops, allow });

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

      const actionPage = /^\/(?:en\/)?gigra\/waitlist\/(?:confirm|unsubscribe)\/?$/.test(pathname);
      if (actionPage) {
        response.setHeader('Referrer-Policy', 'no-referrer');
        response.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      const root = await realpath(distDir);
      let file = await findStaticFile(root, pathname);
      if (!file && !extname(pathname) && !/^\/(?:fonts|assets)(?:\/|$)/.test(pathname)) file = await findStaticFile(root, '/index.html');
      if (!file) return sendJson(response, 404, { error: 'not_found' });

      const extension = extname(file.physical).toLowerCase();
      const type = mimeTypes[extension] || 'application/octet-stream';
      const compressible = file.size >= 1024 && /^(?:text\/|application\/(?:json|manifest)|image\/svg\+xml|font\/woff2)/.test(type);
      const gzip = compressible && acceptsGzip(request.headers['accept-encoding']);
      if (compressible) response.setHeader('Vary', 'Accept-Encoding');
      if (gzip) response.setHeader('Content-Encoding', 'gzip');
      else response.setHeader('Content-Length', file.size);
      response.writeHead(200, {
        'Content-Type': type,
        'Cache-Control': actionPage ? 'no-store' : cachePolicy(pathname, extension),
      });
      if (request.method === 'HEAD') return response.end();
      const stream = createReadStream(file.physical);
      await (gzip ? pipeline(stream, createGzip({ level: 6 }), response) : pipeline(stream, response));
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
