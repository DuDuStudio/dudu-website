import { securityHeaders } from '../server/security.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, realpathSync, statSync, existsSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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
  '.sh',
]);

export const forbiddenRules = [
  { label: 'Internal GCP project ID', pattern: /louis-460302/i },
  { label: 'Internal deployer SA', pattern: /xuanhe-deployer/i },
  { label: 'Local owner username', pattern: /\blizhixu\b/i },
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
  { label: 'Deprecated song.repaint claim', pattern: /song\.repaint/i },
  { label: 'Deprecated partial repaint (zh)', pattern: /局部重繪/ },
  { label: 'Deprecated partial redo (zh)', pattern: /局部重做/ },
  { label: 'Deprecated partial redo (en)', pattern: /partial redo/i },
  { label: 'Unfinished draft marker', pattern: /draft under review/i },
  { label: 'Unapproved Pair 02 asset reference', pattern: /02-vocal-retake/i },
  { label: 'Stale demo placeholder (zh)', pattern: /0\.4\s*私測實錄準備中/ },
  { label: 'Stale demo placeholder (en)', pattern: /0\.4 private test recording in progress/i },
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
  { label: 'Local mounted volume path', pattern: /\/Volumes\// },
  { label: 'Local Linux home path', pattern: /\/home\/[A-Za-z0-9._-]+\// },
  { label: 'Local Windows user path', pattern: /[A-Za-z]:\\Users\\/i },
  { label: 'Legacy Plausible script', pattern: /plausible\.io\/js\/script[^"'\s]*/i },
];

export function scanTextForForbidden(content, relPath) {
  const hits = [];
  for (const rule of forbiddenRules) {
    const match = content.match(rule.pattern);
    if (match) {
      hits.push(`[FORBIDDEN] ${rule.label} matched "${match[0]}" in ${relPath}`);
    }
  }
  return hits;
}

const expectedPlausibleScript = '/vendor/plausible-tracker.js';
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

function parseCspDirectives(policyValue, sourceLabel, errors) {
  const directives = new Map();
  for (const rawPart of policyValue.split(';')) {
    const trimmed = rawPart.trim();
    if (!trimmed) continue;
    const tokens = trimmed.split(/\s+/);
    const name = tokens[0].toLowerCase();
    if (directives.has(name)) {
      errors.push(`[CSP] ${sourceLabel} contains duplicate directive "${name}"`);
      continue;
    }
    directives.set(name, tokens.slice(1).join(' '));
  }
  return directives;
}

function validateCspPolicy(policy, sourceLabel, { allowPlausible = true } = {}, errors) {
  const directives = parseCspDirectives(policy, sourceLabel, errors);
  const expectedScriptSrc = "'self'";
  const expectedConnectSrc = allowPlausible ? "'self' https://plausible.io" : "'self'";
  const scriptSrc = directives.get('script-src');
  if (scriptSrc !== expectedScriptSrc) {
    errors.push(`[CSP] ${sourceLabel} script-src must be exactly "${expectedScriptSrc}" (got ${JSON.stringify(scriptSrc)})`);
  }
  if (directives.get('style-src') !== "'self'") {
    errors.push(`[CSP] ${sourceLabel} style-src must be "'self'"`);
  }
  const connectSrc = directives.get('connect-src');
  if (connectSrc !== expectedConnectSrc) {
    errors.push(`[CSP] ${sourceLabel} connect-src must be exactly "${expectedConnectSrc}" (got ${JSON.stringify(connectSrc)})`);
  }
  const imgSrc = directives.get('img-src');
  if (imgSrc !== "'self' data:") {
    errors.push(`[CSP] ${sourceLabel} img-src must be exactly "'self' data:" (got ${JSON.stringify(imgSrc)})`);
  }
  const mediaSrc = directives.get('media-src');
  if (mediaSrc !== "'self'") {
    errors.push(`[CSP] ${sourceLabel} media-src must be exactly "'self'" (got ${JSON.stringify(mediaSrc)})`);
  }
  if (directives.get('base-uri') !== "'self'") {
    errors.push(`[CSP] ${sourceLabel} base-uri must be "'self'"`);
  }
  if (directives.get('object-src') !== "'none'") {
    errors.push(`[CSP] ${sourceLabel} object-src must be "'none'"`);
  }
  if (directives.get('form-action') !== "'self'") {
    errors.push(`[CSP] ${sourceLabel} form-action must be "'self'"`);
  }
  if (/googletagmanager|google-analytics|analytics\.google\.com|fonts\.googleapis|fonts\.gstatic|unsafe-eval|G-VBQXEDKNMH/i.test(policy)) {
    errors.push(`[CSP] ${sourceLabel} contains a prohibited directive, identifier or domain`);
  }
  if (!allowPlausible && /plausible\.io/i.test(policy)) {
    errors.push(`[CSP] ${sourceLabel} must not permit plausible.io on action or 404 blocks`);
  }
}

export function stripNginxComments(source) {
  let out = '';
  let quote = null;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < source.length) {
        i += 1;
        out += source[i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      if (i < source.length && source[i] === '\n') out += '\n';
      continue;
    }
    out += ch;
  }
  return out;
}

export function validateNginxConfig(rawNginxConfig) {
  const nginxConfig = stripNginxComments(rawNginxConfig);
  const errors = [];
  if (/X-XSS-Protection/i.test(nginxConfig)) {
    errors.push('[HEADERS] nginx.conf must not emit deprecated X-XSS-Protection header');
  }

  // Extract each location block with quote-aware balanced braces so assertions stay strictly block-scoped.
  const locations = [];
  const locationRe = /location\s+([^{]+?)\s*\{/g;
  let match;
  let serverOutsideLocations = '';
  let lastIndex = 0;
  while ((match = locationRe.exec(nginxConfig)) !== null) {
    serverOutsideLocations += nginxConfig.slice(lastIndex, match.index);
    const matcher = match[1].trim();
    let depth = 1;
    let quote = null;
    let pos = locationRe.lastIndex;
    while (pos < nginxConfig.length && depth > 0) {
      const ch = nginxConfig[pos];
      if (quote) {
        if (ch === '\\' && pos + 1 < nginxConfig.length) pos += 1;
        else if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '{') {
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
      }
      pos += 1;
    }
    const body = nginxConfig.slice(locationRe.lastIndex, pos - 1);
    locations.push({ matcher, body });
    lastIndex = pos;
    locationRe.lastIndex = pos;
  }
  serverOutsideLocations += nginxConfig.slice(lastIndex);

  const requireHeadersInBlock = (block, label, requiredPatterns) => {
    for (const [desc, pattern] of requiredPatterns) {
      if (!pattern.test(block)) {
        errors.push(`[NGINX:${label}] Missing ${desc}`);
      }
    }
  };

  const commonSecurityHeaders = [
    ['X-Frame-Options "SAMEORIGIN" always', /add_header\s+X-Frame-Options\s+"SAMEORIGIN"\s+always;/i],
    ['X-Content-Type-Options "nosniff" always', /add_header\s+X-Content-Type-Options\s+"nosniff"\s+always;/i],
    ['Permissions-Policy always', /add_header\s+Permissions-Policy\s+"[^"]+"\s+always;/i],
    ['Strict-Transport-Security "max-age=31536000" always', /add_header\s+Strict-Transport-Security\s+"max-age=31536000"\s+always;/i],
  ];

  // 1. Validate server-level headers, error_page, absolute_redirect, and default CSP.
  requireHeadersInBlock(serverOutsideLocations, 'server', [
    ...commonSecurityHeaders,
    ['Referrer-Policy "strict-origin-when-cross-origin" always', /add_header\s+Referrer-Policy\s+"strict-origin-when-cross-origin"\s+always;/i],
    ['absolute_redirect off', /\babsolute_redirect\s+off;/],
    ['error_page 404 /404.html', /\berror_page\s+404\s+\/404\.html;/],
  ]);
  const serverCsps = [...serverOutsideLocations.matchAll(/add_header\s+Content-Security-Policy\s+"([^"]+)"\s+always;/gi)];
  if (serverCsps.length !== 1) {
    errors.push(`[NGINX:server] Expected exactly 1 server-level Content-Security-Policy header (got ${serverCsps.length})`);
  } else {
    validateCspPolicy(serverCsps[0][1], 'nginx.conf [server]', { allowPlausible: true }, errors);
  }

  // 2. Validate shorthand confirm/unsubscribe strict 404 location block.
  const shorthandBlock = locations.find(({ matcher }) =>
    /^~\s+\^\/\(\?:en\/\)?\?gigra\/\(\?:confirm\|unsubscribe\)/.test(matcher),
  );
  if (!shorthandBlock) {
    errors.push('[NGINX:shorthand-404] Missing location block for shorthand confirm/unsubscribe 404 paths');
  } else {
    requireHeadersInBlock(shorthandBlock.body, 'shorthand-404', [
      ...commonSecurityHeaders,
      ['Referrer-Policy "no-referrer" always', /add_header\s+Referrer-Policy\s+"no-referrer"\s+always;/i],
      ['X-Robots-Tag "noindex, nofollow" always', /add_header\s+X-Robots-Tag\s+"noindex,\s*nofollow"\s+always;/i],
      ['Cache-Control "no-store" always', /add_header\s+Cache-Control\s+"no-store"\s+always;/i],
      ['strict return 404', /\breturn\s+404\b/],
    ]);
    const blockCsps = [...shorthandBlock.body.matchAll(/add_header\s+Content-Security-Policy\s+"([^"]+)"\s+always;/gi)];
    if (blockCsps.length !== 1) {
      errors.push(`[NGINX:shorthand-404] Expected exactly 1 Content-Security-Policy header (got ${blockCsps.length})`);
    } else {
      validateCspPolicy(blockCsps[0][1], 'nginx.conf [shorthand-404]', { allowPlausible: false }, errors);
    }
  }

  // 3. Validate waitlist action page location block (direct static index.html & directory).
  const actionBlock = locations.find(({ matcher }) =>
    /^~\s+\^\/\(\?:en\/\)?\?gigra\/waitlist\/\(\?:confirm\|unsubscribe\)/.test(matcher),
  );
  if (!actionBlock) {
    errors.push('[NGINX:waitlist-action] Missing location block for waitlist confirm/unsubscribe action pages');
  } else {
    requireHeadersInBlock(actionBlock.body, 'waitlist-action', [
      ...commonSecurityHeaders,
      ['Referrer-Policy "no-referrer" always', /add_header\s+Referrer-Policy\s+"no-referrer"\s+always;/i],
      ['X-Robots-Tag "noindex, nofollow" always', /add_header\s+X-Robots-Tag\s+"noindex,\s*nofollow"\s+always;/i],
      ['Cache-Control "no-store" always', /add_header\s+Cache-Control\s+"no-store"\s+always;/i],
      ['try_files without SPA fallback', /try_files\s+\$uri\s+\$uri\/index\.html\s+=404;/],
    ]);
    const blockCsps = [...actionBlock.body.matchAll(/add_header\s+Content-Security-Policy\s+"([^"]+)"\s+always;/gi)];
    if (blockCsps.length !== 1) {
      errors.push(`[NGINX:waitlist-action] Expected exactly 1 Content-Security-Policy header (got ${blockCsps.length})`);
    } else {
      validateCspPolicy(blockCsps[0][1], 'nginx.conf [waitlist-action]', { allowPlausible: false }, errors);
    }
  }

  // 4. Validate internal /404.html block with full security headers (no server add_header inheritance).
  const notFoundBlock = locations.find(({ matcher }) => /^=\s+\/404\.html$/.test(matcher));
  if (!notFoundBlock) {
    errors.push('[NGINX:404-page] Missing exact location = /404.html block');
  } else {
    requireHeadersInBlock(notFoundBlock.body, '404-page', [
      ...commonSecurityHeaders,
      ['internal directive', /\binternal;/],
      ['Referrer-Policy "strict-origin-when-cross-origin" always', /add_header\s+Referrer-Policy\s+"strict-origin-when-cross-origin"\s+always;/i],
      ['X-Robots-Tag "noindex, nofollow" always', /add_header\s+X-Robots-Tag\s+"noindex,\s*nofollow"\s+always;/i],
      ['Cache-Control "no-store" always', /add_header\s+Cache-Control\s+"no-store"\s+always;/i],
    ]);
    const blockCsps = [...notFoundBlock.body.matchAll(/add_header\s+Content-Security-Policy\s+"([^"]+)"\s+always;/gi)];
    if (blockCsps.length !== 1) {
      errors.push(`[NGINX:404-page] Expected exactly 1 Content-Security-Policy header (got ${blockCsps.length})`);
    } else {
      validateCspPolicy(blockCsps[0][1], 'nginx.conf [404-page]', { allowPlausible: true }, errors);
    }
  }

  // 5. Validate legal directory 301 blocks using a strict allowlist:
  //    only `if (-f $document_root/<file>) { return 301 /<file>; }` followed by exact `return 404;`.
  for (const [slug, file] of [
    ['privacy', 'privacy.html'],
    ['terms', 'terms.html'],
  ]) {
    const redirectBlock = locations.find(({ matcher }) =>
      new RegExp(`^~\\s+\\^\\/${slug}\\/\\?\\$$`).test(matcher),
    );
    if (!redirectBlock) {
      errors.push(`[NGINX:legal-301-${slug}] Missing location block for /${slug}/? redirect`);
      continue;
    }
    const escapedFile = file.replace('.', '\\.');
    const strictBlockRe = new RegExp(
      `^\\s*if\\s*\\(\\s*-f\\s+\\$document_root\\/${escapedFile}\\s*\\)\\s*\\{\\s*return\\s+301\\s+\\/${escapedFile};\\s*\\}\\s*return\\s+404;\\s*$`,
    );
    if (!strictBlockRe.test(redirectBlock.body)) {
      errors.push(
        `[NGINX:legal-301-${slug}] Block body must strictly match "if (-f $document_root/${file}) { return 301 /${file}; } return 404;" with no extra directives`,
      );
    }
  }

  // 6. Validate exact-match /health location (no prefix /health match).
  if (locations.some(({ matcher }) => matcher === '/health')) {
    errors.push('[NGINX:health] Prefix location /health is forbidden; use exact location = /health');
  }
  const healthBlock = locations.find(({ matcher }) => /^=\s+\/health$/.test(matcher));
  if (!healthBlock) {
    errors.push('[NGINX:health] Missing exact location = /health block');
  }

  // 6b. Validate exact-match RFC 9116 /.well-known/security.txt block and dotfile deny-all guard.
  const securityTxtBlock = locations.find(({ matcher }) => /^=\s+\/\.well-known\/security\.txt$/.test(matcher));
  if (!securityTxtBlock) {
    errors.push('[NGINX:security-txt] Missing exact location = /.well-known/security.txt block');
  } else {
    requireHeadersInBlock(securityTxtBlock.body, 'security-txt', [
      ...commonSecurityHeaders,
      ['Referrer-Policy "strict-origin-when-cross-origin" always', /add_header\s+Referrer-Policy\s+"strict-origin-when-cross-origin"\s+always;/i],
      ['Cache-Control "public, max-age=3600" always', /add_header\s+Cache-Control\s+"public,\s*max-age=3600"\s+always;/i],
      ['try_files $uri =404', /try_files\s+\$uri\s+=404;/],
    ]);
    const blockCsps = [...securityTxtBlock.body.matchAll(/add_header\s+Content-Security-Policy\s+"([^"]+)"\s+always;/gi)];
    if (blockCsps.length !== 1) {
      errors.push(`[NGINX:security-txt] Expected exactly 1 Content-Security-Policy header (got ${blockCsps.length})`);
    } else {
      validateCspPolicy(blockCsps[0][1], 'nginx.conf [security-txt]', { allowPlausible: true }, errors);
    }
  }
  const dotfilesBlock = locations.find(({ matcher }) => /^~\s+\/\\\.$/.test(matcher));
  if (!dotfilesBlock || !/\bdeny\s+all;/.test(dotfilesBlock.body)) {
    errors.push('[NGINX:dotfiles] Missing location ~ /\\. { deny all; } guard');
  }

  // 7. Validate any other CSP headers emitted in remaining location blocks.
  for (const loc of locations) {
    if (loc === shorthandBlock || loc === actionBlock || loc === notFoundBlock || loc === securityTxtBlock) continue;
    for (const cspMatch of loc.body.matchAll(/add_header\s+Content-Security-Policy\s+"([^"]+)"/gi)) {
      validateCspPolicy(cspMatch[1], `nginx.conf [location ${loc.matcher}]`, { allowPlausible: true }, errors);
    }
  }

  return errors;
}

export function runComplianceGate() {
const errors = [];

if (!existsSync(distDir)) {
  console.error('Compliance gate failed: dist/ does not exist. Run npm run build first.');
  process.exit(1);
}

// 1. Scan index.html, src/, public/, dist/, docs/, root .sh scripts, nginx.conf, README.md (excluding this script)
const rootShellScripts = readdirSync(rootDir)
  .filter((name) => name.endsWith('.sh'))
  .map((name) => resolve(name));

const scanTargets = [
  resolve('index.html'),
  ...walk(resolve('src')),
  ...walk(resolve('public')),
  ...walk(distDir),
  ...walk(resolve('docs')),
  ...rootShellScripts,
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
  errors.push(...scanTextForForbidden(content, rel));
}

// Check served markup and the local app preview, including statically copied legal pages.
const markupFiles = [
  resolve('index.html'),
  resolve('src/gigra/app-preview.html'),
  ...walk(distDir).filter((file) => file.endsWith('.html')),
];
for (const file of markupFiles) {
  const rel = relative(rootDir, file);
  const html = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  for (const tag of html.match(/<[a-z][a-z0-9:-]*(?:"[^"]*"|'[^']*'|[^"'<>])*>/gi) || []) {
    const attrs = tag.replace(/"[^"]*"|'[^']*'/g, '""');
    if (/^<style\b|\s(?:style|on[a-z]+)\s*=/i.test(attrs)) {
      errors.push(`[CSP] Inline style or event attribute in ${rel}`);
    }
    const externalAsset = /^(?:<link\b[^>]*\brel=["']?(?:stylesheet|preload|modulepreload)|<(?:script|img|source|audio|video|iframe)\b)/i;
    if (externalAsset.test(tag) && /\s(?:src(?:set)?|href|poster)\s*=\s*["']?(?:https?:)?\/\//i.test(tag)) {
      errors.push(`[CSP] Remote resource in ${rel}`);
    }
  }
  for (const [script, attrs] of html.matchAll(/<script\b([^>]*)>[\s\S]*?<\/script\s*>/gi)) {
    if (!/\ssrc\s*=/i.test(attrs) && !/\stype=["']application\/ld\+json["']/i.test(attrs)) {
      errors.push(`[CSP] Executable inline script in ${rel}: ${script.slice(0, 60)}`);
    }
  }
}

// 1b. L-04 protection: verify src/gigra/app-preview.html contains no executable markup or external URLs
const appPreviewPath = resolve('src/gigra/app-preview.html');
if (!existsSync(appPreviewPath)) {
  errors.push('[REQUIRED] Missing src/gigra/app-preview.html');
} else {
  const previewHtml = readFileSync(appPreviewPath, 'utf8');
  const previewForbidden = [
    { label: 'script tag', pattern: /<script\b/i },
    { label: 'inline event handler', pattern: /\bon[a-z]+\s*=/i },
    { label: 'javascript: URL', pattern: /javascript\s*:/i },
    { label: 'external http(s) URL', pattern: /https?:\/\//i },
  ];
  for (const rule of previewForbidden) {
    const match = previewHtml.match(rule.pattern);
    if (match) {
      errors.push(`[APP-PREVIEW] Forbidden ${rule.label} matched "${match[0]}" in src/gigra/app-preview.html`);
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

function readWebpDimensions(buf) {
  if (buf.length < 30 || buf.subarray(0, 4).toString('ascii') !== 'RIFF' || buf.subarray(8, 12).toString('ascii') !== 'WEBP') {
    return null;
  }
  const chunk = buf.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
    const bits = buf.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  if (chunk === 'VP8 ' && buf.length >= 30) {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

// 3. Verify Gigra 1200x630 OG image and Wave 1 Hero + Demo assets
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

const wave1AssetSpecs = [
  {
    rel: 'gigra/hero-workspace-2x.png',
    bytes: 194394,
    sha256: 'de6e1cd3f4db68d3fb30bf4990be1e5e62f9d76f95ee35bb9a81ce18d152ebca',
    kind: 'png',
    width: 1440,
    height: 900,
  },
  {
    rel: 'gigra/hero-workspace-2x.webp',
    bytes: 76456,
    sha256: 'e88e9a51fa14a7c0aafa34d6b8054c60693d2190082de5cf2268898d7d7eb8ad',
    kind: 'webp',
    width: 1440,
    height: 900,
  },
  {
    rel: 'gigra/demos/01-vocal-sing-before.m4a',
    bytes: 149489,
    sha256: '2f5a8a4248a98da1a6597f54e8fe77e253ed500986f9c661ac8fb0e6fffc84a8',
    kind: 'm4a',
  },
  {
    rel: 'gigra/demos/01-vocal-sing-before.mp3',
    bytes: 145197,
    sha256: '1e8fc7d95f6fca91a618e0e12d93e76356b29d77f032629c75dabfe98f0651ce',
    kind: 'mp3',
  },
  {
    rel: 'gigra/demos/01-vocal-sing-after.m4a',
    bytes: 149509,
    sha256: 'a1bf2b72084a9bce183b1dcb0aef41dacd6e8a3c34f59d0b5cf7beb7bb06b9f1',
    kind: 'm4a',
  },
  {
    rel: 'gigra/demos/01-vocal-sing-after.mp3',
    bytes: 145197,
    sha256: '615eb0d442d7033fc74f35908f2ab8d44863e466d7f42c797cff08cf2ee9e443',
    kind: 'mp3',
  },
  {
    rel: 'gigra/demos/03-song-generate-before.m4a',
    bytes: 369638,
    sha256: '3eac95c39772b0bcc357a103fb32a15398b66f77e54c1f6d024ed7a868f641b2',
    kind: 'm4a',
  },
  {
    rel: 'gigra/demos/03-song-generate-before.mp3',
    bytes: 361197,
    sha256: 'fccd68880c9f544669032133f834f24112d3ccec5b6a4e12b9cd1ad0b39f5823',
    kind: 'mp3',
  },
  {
    rel: 'gigra/demos/03-song-generate-after.m4a',
    bytes: 369869,
    sha256: 'd2ae68d594329a692dfa5b1759744ff93d2c0c0a04de3802d797a361ab5396dd',
    kind: 'm4a',
  },
  {
    rel: 'gigra/demos/03-song-generate-after.mp3',
    bytes: 361197,
    sha256: '346b2afce49c5d85eee1a547420fc0c0453ae9c8e1289d0ad6c9d8676a1b1b5e',
    kind: 'mp3',
  },
];

const verifiedAssetHashes = { public: new Map(), dist: new Map() };

for (const baseLabel of ['public', 'dist']) {
  const baseDir = baseLabel === 'public' ? resolve('public') : distDir;
  for (const spec of wave1AssetSpecs) {
    const full = join(baseDir, spec.rel);
    if (!existsSync(full)) {
      errors.push(`[REQUIRED] Missing Wave 1 asset: ${baseLabel}/${spec.rel}`);
      continue;
    }
    const buf = readFileSync(full);
    if (buf.length !== spec.bytes) {
      errors.push(`[ASSET] ${baseLabel}/${spec.rel} unexpected byte size: ${buf.length} (expected ${spec.bytes})`);
      continue;
    }
    const actualHash = sha256(buf);
    verifiedAssetHashes[baseLabel].set(spec.rel, actualHash);
    if (actualHash !== spec.sha256) {
      errors.push(`[ASSET] ${baseLabel}/${spec.rel} SHA-256 mismatch: ${actualHash} (expected ${spec.sha256})`);
    }
    if (spec.kind === 'png') {
      const pngSig = buf.subarray(0, 8).toString('hex');
      const width = buf.readUInt32BE(16);
      const height = buf.readUInt32BE(20);
      if (pngSig !== '89504e470d0a1a0a' || width !== spec.width || height !== spec.height) {
        errors.push(`[ASSET] ${baseLabel}/${spec.rel} invalid PNG header or dimensions: ${width}x${height}`);
      }
    } else if (spec.kind === 'webp') {
      const dims = readWebpDimensions(buf);
      if (!dims || dims.width !== spec.width || dims.height !== spec.height) {
        errors.push(`[ASSET] ${baseLabel}/${spec.rel} invalid WebP header or dimensions`);
      }
    } else if (spec.kind === 'm4a') {
      if (buf.length < 12 || buf.subarray(4, 8).toString('ascii') !== 'ftyp') {
        errors.push(`[ASSET] ${baseLabel}/${spec.rel} missing ISO ftyp box header`);
      }
    } else if (spec.kind === 'mp3') {
      const hasId3 = buf.length >= 3 && buf.subarray(0, 3).toString('ascii') === 'ID3';
      const hasMpegSync = buf.length >= 2 && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
      if (!hasId3 && !hasMpegSync) {
        errors.push(`[ASSET] ${baseLabel}/${spec.rel} missing ID3 or MPEG frame sync header`);
      }
    }
  }
}

for (const spec of wave1AssetSpecs) {
  const pubHash = verifiedAssetHashes.public.get(spec.rel);
  const distHash = verifiedAssetHashes.dist.get(spec.rel);
  if (pubHash && distHash && pubHash !== distHash) {
    errors.push(`[ASSET] public/${spec.rel} and dist/${spec.rel} SHA-256 diverged (${pubHash} vs ${distHash})`);
  }
}

const allowedGigraStaticFiles = new Set([
  'icon-32.png',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'icon.svg',
  'og-1200x630.png',
  'site.webmanifest',
  ...wave1AssetSpecs.map((spec) => spec.rel.replace(/^gigra\//, '')),
]);

const allowedDistGigraRoutes = new Set([
  'index.html',
  'features/index.html',
  'features/ai/index.html',
  'pricing/index.html',
  'waitlist/index.html',
  'waitlist/confirm/index.html',
  'waitlist/unsubscribe/index.html',
  'release-notes/index.html',
  'manual/index.html',
  'privacy/index.html',
  'terms/index.html',
  'refund/index.html',
]);

for (const [label, dirToCheck, allowRoutes] of [
  ['public/gigra', resolve('public/gigra'), false],
  ['dist/gigra', join(distDir, 'gigra'), true],
]) {
  for (const filePath of walk(dirToCheck)) {
    const relFromGigra = relative(dirToCheck, filePath).replaceAll('\\', '/');
    const isAllowed =
      allowedGigraStaticFiles.has(relFromGigra) || (allowRoutes && allowedDistGigraRoutes.has(relFromGigra));
    if (!isAllowed) {
      errors.push(`[BOUNDARY] Unexpected file in ${label}: ${relFromGigra}`);
    }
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
  if (!initContent.includes(`'.${expectedPlausibleScript}'`) || !/\binit\s*\(\s*\{/.test(initContent)) {
    errors.push('[ANALYTICS] dist/plausible-init.js is missing Plausible initialization options');
  }
  for (const key of ['formSubmissions', 'fileDownloads', 'outboundLinks']) {
    if (!new RegExp(`\\b${key}\\s*:\\s*false\\b`).test(initContent)) {
      errors.push(`[ANALYTICS] dist/plausible-init.js must disable ${key}`);
    }
  }
}

if (!existsSync(join(distDir, expectedPlausibleScript))) {
  errors.push(`[REQUIRED] Missing local Plausible module: ${expectedPlausibleScript}`);
}

// 5. Verify canonical tags and Plausible script on static legal pages, plus static internal 404.html safety
for (const [relPath, expectedCanonical] of [
  ['dist/privacy.html', 'https://www.dudustudio.monster/privacy.html'],
  ['dist/terms.html', 'https://www.dudustudio.monster/terms.html'],
]) {
  const html = readFileSync(resolve(relPath), 'utf8');
  if (!html.includes(`rel="canonical" href="${expectedCanonical}"`)) {
    errors.push(`[SEO] Missing canonical link ${expectedCanonical} in ${relPath}`);
  }
  if (!html.includes(`src="${expectedPlausibleInit}"`)) {
    errors.push(`[ANALYTICS] Missing local Plausible entry in ${relPath}`);
  }
}

const notFoundPagePath = join(distDir, '404.html');
if (!existsSync(notFoundPagePath)) {
  errors.push('[REQUIRED] Missing dist/404.html for Nginx internal error_page 404');
} else {
  const notFoundHtml = readFileSync(notFoundPagePath, 'utf8');
  if (!notFoundHtml.includes('content="noindex, nofollow"')) {
    errors.push('[SEO] dist/404.html must include meta robots noindex, nofollow');
  }
  if (/<script\b/i.test(notFoundHtml) || /\bon[a-z]+\s*=/i.test(notFoundHtml)) {
    errors.push('[CSP] dist/404.html must not contain scripts or inline event handlers');
  }
}

// 5b. Verify RFC 9116 /.well-known/security.txt in both public/ and dist/
const publicSecurityTxtPath = resolve('public/.well-known/security.txt');
const distSecurityTxtPath = join(distDir, '.well-known/security.txt');
if (!existsSync(publicSecurityTxtPath) || !existsSync(distSecurityTxtPath)) {
  errors.push('[REQUIRED] Missing public/.well-known/security.txt or dist/.well-known/security.txt');
} else {
  const pubBuf = readFileSync(publicSecurityTxtPath);
  const distBuf = readFileSync(distSecurityTxtPath);
  if (!pubBuf.equals(distBuf)) {
    errors.push('[SECURITY-TXT] public/.well-known/security.txt and dist/.well-known/security.txt diverged');
  }
  const secTxt = distBuf.toString('utf8');
  for (const [field, expectedLine] of [
    ['Contact', /^Contact:\s*mailto:info@dudustudio\.monster$/m],
    ['Canonical', /^Canonical:\s*https:\/\/www\.dudustudio\.monster\/\.well-known\/security\.txt$/m],
    ['Preferred-Languages', /^Preferred-Languages:\s*zh-Hant,\s*en$/m],
    ['Policy', /^Policy:\s*https:\/\/www\.dudustudio\.monster\/privacy\.html$/m],
  ]) {
    if (!expectedLine.test(secTxt)) {
      errors.push(`[SECURITY-TXT] Missing or invalid RFC 9116 ${field} field in dist/.well-known/security.txt`);
    }
  }
  const expiresMatch = secTxt.match(/^Expires:\s*(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))$/m);
  if (!expiresMatch) {
    errors.push('[SECURITY-TXT] Missing or non-RFC-3339 Expires field in dist/.well-known/security.txt');
  } else {
    const expiresMs = Date.parse(expiresMatch[1]);
    if (!Number.isFinite(expiresMs) || expiresMs <= Date.now()) {
      errors.push(`[SECURITY-TXT] Expires timestamp is invalid or already expired: ${expiresMatch[1]}`);
    }
  }
}

// 6. Verify all 30 prerendered routes & sitemap entries
const expectedRoutes = [
  '/',
  '/en/',
  '/research/',
  '/en/research/',
  '/enterprise/',
  '/en/enterprise/',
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
  const enEnterprisePage = route === '/en/enterprise/';
  const excludedFromSitemap = actionPage || enEnterprisePage;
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
      !html.includes(`src="${expectedPlausibleInit}"`)
    ) {
      errors.push(`[ANALYTICS] Missing local Plausible entry on route: ${route}`);
    }
    if (enEnterprisePage && !html.includes('content="noindex, follow"')) {
      errors.push(`[ROUTE] /en/enterprise/ must stay noindex, follow per Plan B`);
    }
    if (html.includes('<div id="root"></div>')) {
      errors.push(`[SSR] Empty root div in dist${route}index.html`);
    }
  }
  const fullUrl = `https://www.dudustudio.monster${route}`;
  if (sitemapXml && sitemapXml.includes(`<loc>${fullUrl}</loc>`) === excludedFromSitemap) {
    errors.push(`[SITEMAP] Incorrect visibility in dist/sitemap.xml: ${fullUrl}`);
  }
}

// 7. Verify the active Node CSP/security headers and block-scoped Nginx policy.
if ('X-XSS-Protection' in securityHeaders) {
  errors.push('[HEADERS] server/security.mjs must not emit deprecated X-XSS-Protection header');
}
validateCspPolicy(securityHeaders['Content-Security-Policy'], 'server/security.mjs', { allowPlausible: true }, errors);

const nginxConfig = readFileSync(resolve('nginx.conf'), 'utf8');
errors.push(...validateNginxConfig(nginxConfig));

if (errors.length > 0) {
  console.error(`Compliance gate FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Compliance gate PASSED: scanned ${scanTargets.length} files across src/, public/, dist/, docs/, root .sh, nginx.conf, README.md; verified ${expectedRoutes.length} prerendered routes, ${pr14Summary}, app-preview.html safety, 1200x630 OG PNG, self-hosted font, canonical links, sitemap, and Node/Nginx security headers.`,
);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runComplianceGate();
}
