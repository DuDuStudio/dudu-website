import { securityHeaders } from '../server/security.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const rootDir = resolve('.');
const distDir = resolve('dist');
const textExts = new Set([
  '.html',
  '.js',
  '.jsx',
  '.mjs',
  '.css',
  '.xml',
  '.txt',
  '.json',
  '.md',
  '.conf',
  '.webmanifest',
  '.svg',
]);

const forbiddenRules = [
  { label: 'Internal GCP project ID', pattern: /louis-460302/i },
  { label: 'Fake LINE URL', pattern: /line\.me\/R\/ti\/p\/@dudustudio/i },
  { label: 'Fake LINE label', pattern: /LINE\s*@dudustudio/i },
  { label: 'Fake LINE handle', pattern: /@dudustudio(?!\.monster\b)/i },
  { label: 'GA4 ID', pattern: /G-VBQXEDKNMH/ },
  { label: 'Google Tag Manager', pattern: /googletagmanager/i },
  { label: 'Google Analytics', pattern: /google-analytics/i },
  { label: 'Google Analytics collect', pattern: /analytics\.google\.com/i },
  { label: 'Google Fonts CSS CDN', pattern: /fonts\.googleapis/i },
  { label: 'Google Fonts static CDN', pattern: /fonts\.gstatic/i },
  { label: 'Old Firebase Hosting template', pattern: /Welcome to Firebase Hosting/i },
  { label: 'Legacy Firebase reference', pattern: /Firebase/i },
  { label: 'Prohibited case (zhihong)', pattern: /志宏/ },
  { label: 'Prohibited case (catering)', pattern: /團膳/ },
  { label: 'Prohibited case (weekly menu)', pattern: /週菜單/ },
  { label: 'Old NewebPay text', pattern: /藍新/ },
  { label: 'Old Gantt chart text', pattern: /甘特圖/ },
  { label: 'Refund fee wording', pattern: /手續費/ },
  { label: 'Legacy Portaly billing', pattern: /\bPortaly\b/i },
  { label: 'Stale 0.3.0 release mention', pattern: /\b0\.3\.0\b/ },
  { label: 'Deprecated repaint claim', pattern: /\brepaint\b/i },
  { label: 'Deprecated partial redo (zh)', pattern: /局部重做/ },
  { label: 'Deprecated partial redo (en)', pattern: /partial redo/i },
  { label: 'Unfinished draft marker', pattern: /draft under review/i },
  { label: 'TBC placeholder', pattern: /\bTBC\b/i },
  { label: 'Unconfirmed placeholder (zh)', pattern: /待確認/ },
  { label: 'Deletion receipt claim (zh)', pattern: /刪除收據/ },
  { label: 'Deletion receipt claim (en)', pattern: /deletion receipts?/i },
  { label: 'Fixed-second deletion claim (zh)', pattern: /固定秒數/ },
  { label: 'Fixed-second deletion claim (en)', pattern: /fixed-second/i },
  { label: 'Unverified PreOrder offer', pattern: /schema\.org\/PreOrder/i },
  { label: 'Legacy ironvox MCP command', pattern: /claude mcp add ironvox/i },
  { label: 'Legacy ironvox name', pattern: /\bironvox\b/i },
  { label: 'Stale date 2026-12-03', pattern: /2026-12-03/ },
  { label: 'Local absolute macOS path', pattern: /\/Users\// },
  { label: 'Legacy Plausible script', pattern: /plausible\.io\/js\/script[^"'\s]*/i },
];

const expectedPlausibleScript = 'https://plausible.io/js/pa-S9W9p3LC1_yYc_S0fq0Ce.js';
const expectedPlausibleInit = '/plausible-init.js';

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      walk(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

function extractBodyBuffer(html, label) {
  const match = html.match(/<body\b[^>]*>[\s\S]*?<\/body>/i);
  if (!match) {
    throw new Error(`Could not extract <body>...</body> from ${label}`);
  }
  return Buffer.from(match[0], 'utf8');
}

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

const errors = [];

if (!existsSync(distDir)) {
  console.error('Compliance gate failed: dist/ does not exist. Run npm run build first.');
  process.exit(1);
}

// 1. Scan index.html, src/, public/, dist/, nginx.conf, README.md (excluding this script)
const scanTargets = [
  resolve('index.html'),
  ...walk(resolve('src')),
  ...walk(resolve('public')),
  ...walk(distDir),
  resolve('nginx.conf'),
  resolve('README.md'),
].filter((filePath) => {
  if (!existsSync(filePath)) return false;
  const rel = relative(rootDir, filePath);
  if (rel === 'scripts/compliance-gate.mjs') return false;
  return textExts.has(extname(filePath).toLowerCase());
});

for (const file of scanTargets) {
  const rel = relative(rootDir, file);
  const content = readFileSync(file, 'utf8');
  for (const rule of forbiddenRules) {
    const match = content.match(rule.pattern);
    if (match) {
      errors.push(`[FORBIDDEN] ${rule.label} matched "${match[0]}" in ${rel}`);
    }
  }
}

// 2. Verify PR #14 protected DuDuClaw privacy policy <body> byte/SHA-256 identity
const publicPrivacyPath = resolve('public/duduclaw/privacy/index.html');
const distPrivacyPath = join(distDir, 'duduclaw/privacy/index.html');
let pr14Summary = '';
if (!existsSync(publicPrivacyPath) || !existsSync(distPrivacyPath)) {
  errors.push('[PROTECTED] Missing public or dist duduclaw/privacy/index.html');
} else {
  try {
    const originHtml = execFileSync(
      'git',
      ['show', 'origin/main:public/duduclaw/privacy/index.html'],
      { encoding: 'utf8' },
    );
    const publicHtml = readFileSync(publicPrivacyPath, 'utf8');
    const distHtml = readFileSync(distPrivacyPath, 'utf8');

    const originBody = extractBodyBuffer(originHtml, 'origin/main:public/duduclaw/privacy/index.html');
    const publicBody = extractBodyBuffer(publicHtml, 'public/duduclaw/privacy/index.html');
    const distBody = extractBodyBuffer(distHtml, 'dist/duduclaw/privacy/index.html');

    const originHash = sha256(originBody);
    const publicHash = sha256(publicBody);
    const distHash = sha256(distBody);

    if (publicHash !== originHash || !publicBody.equals(originBody)) {
      errors.push(
        `[PROTECTED] public/duduclaw/privacy/index.html <body> drifted from origin/main (public=${publicHash}, origin=${originHash})`,
      );
    }
    if (distHash !== originHash || !distBody.equals(originBody)) {
      errors.push(
        `[PROTECTED] dist/duduclaw/privacy/index.html <body> drifted from origin/main (dist=${distHash}, origin=${originHash})`,
      );
    }
    pr14Summary = `PR #14 <body> SHA-256 exact match (${originBody.length} bytes, ${originHash.slice(0, 12)})`;
  } catch (err) {
    errors.push(`[PROTECTED] Failed PR #14 <body> comparison: ${err.message}`);
  }
}

// 3. Verify Gigra 1200x630 OG image
const ogPath = join(distDir, 'gigra/og-1200x630.png');
if (!existsSync(ogPath)) {
  errors.push('[REQUIRED] Missing dist/gigra/og-1200x630.png');
} else {
  const buf = readFileSync(ogPath);
  const pngSig = buf.subarray(0, 8).toString('hex');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (pngSig !== '89504e470d0a1a0a' || width !== 1200 || height !== 630) {
    errors.push(`[ASSET] dist/gigra/og-1200x630.png invalid PNG dimensions: ${width}x${height} (expected 1200x630)`);
  }
}

// 4. Verify local self-hosted font and Plausible init script
const fontPath = join(distDir, 'fonts/UncutSans-Variable.woff2');
if (!existsSync(fontPath) || statSync(fontPath).size < 10000) {
  errors.push('[REQUIRED] Missing or invalid dist/fonts/UncutSans-Variable.woff2');
}
const plausibleInitPath = join(distDir, 'plausible-init.js');
if (!existsSync(plausibleInitPath)) {
  errors.push('[REQUIRED] Missing dist/plausible-init.js');
} else {
  const initContent = readFileSync(plausibleInitPath, 'utf8');
  if (!initContent.includes('window.plausible') || !/plausible\.init\s*\(\s*\{/.test(initContent)) {
    errors.push('[ANALYTICS] dist/plausible-init.js is missing Plausible initialization options');
  }
  for (const key of ['formSubmissions', 'fileDownloads', 'outboundLinks']) {
    if (!new RegExp(`\\b${key}\\s*:\\s*false\\b`).test(initContent)) {
      errors.push(`[ANALYTICS] dist/plausible-init.js must disable ${key}`);
    }
  }
}

// 5. Verify canonical tags and Plausible script on static legal pages
for (const [relPath, expectedCanonical] of [
  ['dist/privacy.html', 'https://www.dudustudio.monster/privacy.html'],
  ['dist/terms.html', 'https://www.dudustudio.monster/terms.html'],
]) {
  const html = readFileSync(resolve(relPath), 'utf8');
  if (!html.includes(`rel="canonical" href="${expectedCanonical}"`)) {
    errors.push(`[SEO] Missing canonical link ${expectedCanonical} in ${relPath}`);
  }
  if (!html.includes(`src="${expectedPlausibleScript}"`) || !html.includes(`src="${expectedPlausibleInit}"`)) {
    errors.push(`[ANALYTICS] Missing upgraded Plausible scripts in ${relPath}`);
  }
}

// 6. Verify all 26 prerendered routes & sitemap entries
const expectedRoutes = [
  '/',
  '/en/',
  ...['', 'features', 'features/ai', 'pricing', 'waitlist', 'release-notes', 'manual', 'privacy', 'terms', 'refund', 'waitlist/confirm', 'waitlist/unsubscribe'].flatMap(
    (p) => [`/gigra${p ? `/${p}` : ''}/`, `/en/gigra${p ? `/${p}` : ''}/`],
  ),
];

const sitemapPath = join(distDir, 'sitemap.xml');
const sitemapXml = existsSync(sitemapPath) ? readFileSync(sitemapPath, 'utf8') : '';
if (!sitemapXml) {
  errors.push('[REQUIRED] Missing dist/sitemap.xml');
}

for (const route of expectedRoutes) {
  const actionPage = /waitlist\/(?:confirm|unsubscribe)\/$/.test(route);
  const htmlPath = route === '/' ? join(distDir, 'index.html') : join(distDir, route.slice(1), 'index.html');
  if (!existsSync(htmlPath)) {
    errors.push(`[ROUTE] Missing prerendered page: dist${route}index.html`);
  } else {
    const html = readFileSync(htmlPath, 'utf8');
    if (actionPage) {
      if (
        !html.includes('content="noindex, nofollow"') ||
        html.includes('data-site-analytics') ||
        html.includes('plausible.io') ||
        html.includes(expectedPlausibleInit)
      ) {
        errors.push(`[ROUTE] Action page must disable indexing and analytics: ${route}`);
      }
    } else if (
      !html.includes(`src="${expectedPlausibleScript}"`) ||
      !html.includes(`src="${expectedPlausibleInit}"`)
    ) {
      errors.push(`[ANALYTICS] Missing upgraded Plausible scripts on route: ${route}`);
    }
    if (html.includes('<div id="root"></div>')) {
      errors.push(`[SSR] Empty root div in dist${route}index.html`);
    }
  }
  const fullUrl = `https://www.dudustudio.monster${route}`;
  if (sitemapXml && sitemapXml.includes(`<loc>${fullUrl}</loc>`) === actionPage) {
    errors.push(`[SITEMAP] Incorrect visibility in dist/sitemap.xml: ${fullUrl}`);
  }
}

// 7. Verify the active CSP and the archived Nginx policy.
const policies = {
  'server/security.mjs': securityHeaders['Content-Security-Policy'],
  'nginx.conf': readFileSync(resolve('nginx.conf'), 'utf8'),
};
for (const [source, policy] of Object.entries(policies)) {
  if (!policy.includes('https://plausible.io')) {
    errors.push(`[CSP] ${source} must allow https://plausible.io`);
  }
  const scriptSrcMatch = policy.match(/script-src\s+([^;"]+)/i);
  if (!scriptSrcMatch) {
    errors.push(`[CSP] ${source} is missing a script-src directive`);
  } else {
    const scriptSrc = scriptSrcMatch[1];
    if (scriptSrc.includes('unsafe-inline')) {
      errors.push(`[CSP] ${source} script-src must not allow unsafe-inline`);
    }
    if (!scriptSrc.includes('https://plausible.io')) {
      errors.push(`[CSP] ${source} script-src must allow https://plausible.io`);
    }
  }
  if (/googletagmanager|google-analytics|analytics\.google\.com|fonts\.googleapis|fonts\.gstatic|unsafe-eval|G-VBQXEDKNMH/i.test(policy)) {
    errors.push(`[CSP] ${source} contains a prohibited directive, identifier or domain`);
  }
}

if (errors.length > 0) {
  console.error(`Compliance gate FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Compliance gate PASSED: scanned ${scanTargets.length} files across src/, public/, dist/, nginx.conf, README.md; verified 26 prerendered routes, ${pr14Summary}, 1200x630 OG PNG, self-hosted font, canonical links, sitemap, and Node/Nginx CSP.`,
);
