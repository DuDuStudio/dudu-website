import { build } from 'vite';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const temporary = resolve('dist/.prerender-tmp');
const buildDate = '2026-12-25';

const escapeAttr = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

function stripDynamicHead(template) {
  return template
    .replace(/<title>[\s\S]*?<\/title>/, '<title>__TITLE__</title>')
    .replace(/<meta (?:name="(?:title|description|keywords|robots|theme-color|twitter:[^"]+)"|property="og:[^"]+")[^>]*>\s*/g, '')
    .replace(/<link rel="(?:canonical|alternate|icon|apple-touch-icon|manifest)"[^>]*>\s*/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
}

try {
  await build({
    build: {
      ssr: 'src/prerender-entry.jsx',
      outDir: temporary,
      emptyOutDir: true,
      rollupOptions: {
        output: { entryFileNames: 'entry.mjs' },
      },
    },
  });

  const {
    App,
    Gigra,
    companyOrigin,
    companyPages,
    companyMetadata,
    companyStructuredData,
    companyIconLinks,
    gigraPages,
    gigraPathFor,
    gigraMetadata,
    gigraOrigin,
    gigraStructuredData,
    gigraIcons,
    gigraIconLinks,
  } = await import(pathToFileURL(resolve(temporary, 'entry.mjs')));

  const rawTemplate = await readFile('dist/index.html', 'utf8');
  const baseTemplate = stripDynamicHead(rawTemplate);
  const sitemapEntries = [];

  // 1. Prerender Company Multi-Page IA (/, /en/, /research/, /en/research/, /enterprise/, /en/enterprise/)
  for (const { lang, page, path } of companyPages) {
    const meta = companyMetadata(lang, page);
    const bodyHtml = renderToString(createElement(App, { lang, page }));
    const tags = [
      `<meta name="title" content="${escapeAttr(meta.title)}" />`,
      `<meta name="description" content="${escapeAttr(meta.description)}" />`,
      `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}" />`,
      `<meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)" />`,
      `<meta name="theme-color" content="#090A0D" media="(prefers-color-scheme: dark)" />`,
      `<link rel="canonical" href="${escapeAttr(meta.url)}" />`,
      ...meta.alternates.map(
        ([hreflang, href]) => `<link rel="alternate" hreflang="${escapeAttr(hreflang)}" href="${escapeAttr(href)}" />`,
      ),
      ...companyIconLinks.map(
        (attrs) =>
          `<link ${Object.entries(attrs)
            .map(([k, v]) => `${k}="${escapeAttr(v)}"`)
            .join(' ')} />`,
      ),
      ...Object.entries({
        'og:type': 'website',
        'og:url': meta.url,
        'og:title': meta.title,
        'og:description': meta.description,
        'og:image': meta.image,
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': 'Dudu Technology Ltd.',
        'og:site_name': 'Dudu Technology Ltd.',
        'og:locale': meta.locale,
      }).map(([property, val]) => `<meta property="${property}" content="${escapeAttr(val)}" />`),
      ...Object.entries({
        'twitter:card': 'summary_large_image',
        'twitter:title': meta.title,
        'twitter:description': meta.description,
        'twitter:image': meta.image,
      }).map(([name, val]) => `<meta name="${name}" content="${escapeAttr(val)}" />`),
      `<script type="application/ld+json">${JSON.stringify(companyStructuredData(lang, page)).replaceAll('<', '\\u003c')}</script>`,
    ].join('\n    ');

    const html = baseTemplate
      .replace(/<html\b[^>]*>/, `<html lang="${meta.htmlLang}" class="theme-corp" data-site="corp">`)
      .replace('<title>__TITLE__</title>', `<title>${escapeAttr(meta.title)}</title>`)
      .replace('</head>', `    ${tags}\n  </head>`)
      .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);

    const outDir = path === '/' ? resolve('dist') : resolve('dist', path.slice(1));
    await mkdir(outDir, { recursive: true });
    await writeFile(resolve(outDir, 'index.html'), html);
    if (!meta.noindex) {
      const priority = path === '/' ? '1.0' : path === '/en/' ? '0.9' : '0.8';
      sitemapEntries.push({ loc: meta.url, priority });
    }
  }

  // 2. Prerender both Gigra locales.
  for (const lang of ['zh-TW', 'en']) {
    for (const page of gigraPages) {
      const meta = gigraMetadata(lang, page);
      const bodyHtml = renderToString(createElement(Gigra, { lang, page }));
      const htmlLang = lang === 'en' ? 'en' : 'zh-Hant';
      const template = meta.noindex
        ? baseTemplate.replace(/<script data-site-analytics[^>]*>[\s\S]*?<\/script>\s*/g, '')
        : baseTemplate;
      const tags = [
        `<meta name="title" content="${escapeAttr(meta.title)}" />`,
        `<meta name="description" content="${escapeAttr(meta.description)}" />`,
        `<meta name="robots" content="${meta.noindex ? 'noindex, nofollow' : 'index, follow'}" />`,
        `<meta name="theme-color" content="#161A20" />`,
        `<link rel="canonical" href="${escapeAttr(meta.url)}" />`,
        ...gigraIconLinks.map(
          (attrs) =>
            `<link ${Object.entries(attrs)
              .map(([k, v]) => `${k}="${escapeAttr(v)}"`)
              .join(' ')} />`,
        ),
        ...['zh-TW', 'en', 'x-default'].map(
          (locale) =>
            `<link rel="alternate" hreflang="${locale}" href="${gigraOrigin + gigraPathFor(locale === 'en' ? 'en' : 'zh-TW', page)}" />`,
        ),
        ...Object.entries({
          'og:type': 'website',
          'og:title': meta.title,
          'og:description': meta.description,
          'og:url': meta.url,
          'og:image': meta.image,
          'og:image:width': String(gigraIcons.shareWidth),
          'og:image:height': String(gigraIcons.shareHeight),
          'og:image:alt': 'Gigra — Native Mac DAW with Human-Led AI',
          'og:site_name': 'Gigra',
          'og:locale': lang === 'en' ? 'en_US' : 'zh_TW',
        }).map(([property, val]) => `<meta property="${property}" content="${escapeAttr(val)}" />`),
        ...Object.entries({
          'twitter:card': 'summary_large_image',
          'twitter:title': meta.title,
          'twitter:description': meta.description,
          'twitter:image': meta.image,
        }).map(([name, val]) => `<meta name="${name}" content="${escapeAttr(val)}" />`),
        `<script type="application/ld+json">${JSON.stringify(gigraStructuredData(lang, page)).replaceAll('<', '\\u003c')}</script>`,
      ].join('\n    ');

      const html = template
        .replace(/<html\b[^>]*>/, `<html lang="${htmlLang}" class="theme-gigra" data-site="gigra">`)
        .replace('<title>__TITLE__</title>', `<title>${escapeAttr(meta.title)}</title>`)
        .replace('</head>', `    ${tags}\n  </head>`)
        .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);

      const outDir = resolve('dist', gigraPathFor(lang, page).slice(1));
      await mkdir(outDir, { recursive: true });
      await writeFile(resolve(outDir, 'index.html'), html);
      if (!meta.noindex) sitemapEntries.push({ loc: meta.url, priority: page === '' ? '0.8' : '0.6' });
    }
  }

  // 3. Static legal pages in sitemap
  for (const staticPath of ['/duduclaw/privacy/', '/privacy.html', '/terms.html']) {
    sitemapEntries.push({ loc: `${companyOrigin}${staticPath}`, priority: '0.3' });
  }

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries.map(
      ({ loc, priority }) =>
        `  <url><loc>${loc}</loc><lastmod>${buildDate}</lastmod><priority>${priority}</priority></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');

  await writeFile(resolve('dist/sitemap.xml'), sitemapXml);
  console.log(`Prerendered ${companyPages.length + gigraPages.length * 2} pages and generated dist/sitemap.xml (${sitemapEntries.length} URLs).`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
