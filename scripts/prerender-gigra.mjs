import { build } from 'vite';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// The SPA still handles navigation; each entry also ships readable, localized HTML.
const temporary = resolve('dist/.gigra-prerender');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
try {
  await build({ build: { ssr: 'src/gigra/prerender-entry.jsx', outDir: temporary, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'entry.mjs' } } } });
  const { Gigra, pages, pathFor, metadata, origin, structuredData } = await import(pathToFileURL(resolve(temporary, 'entry.mjs')));
  const template = await readFile('dist/index.html', 'utf8');
  const sitemap = await readFile('public/sitemap.xml', 'utf8');
  const urls = [];
  for (const lang of ['zh-TW', 'en']) {
    for (const page of pages) {
      const meta = metadata(lang, page);
      let html = template.replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(meta.title)}</title>`)
        .replace(/<meta (?:name="(?:title|description|keywords|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g, '')
        .replace(/<link rel="canonical"[^>]*>/g, '')
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
        .replace(/<link rel="icon"[^>]*>/g, '')
        .replace('<div id="root"></div>', `<div id="root">${renderToString(createElement(Gigra, { lang, page }))}</div>`);
      const tags = [
        `<meta name="description" content="${escape(meta.description)}" />`,
        `<link rel="canonical" href="${meta.url}" />`,
        '<link rel="icon" type="image/svg+xml" href="/gigra/icon.svg" />',
        ...['zh-TW', 'en', 'x-default'].map(locale => `<link rel="alternate" hreflang="${locale}" href="${origin + pathFor(locale === 'en' ? 'en' : 'zh-TW', page)}" />`),
        ...Object.entries({ 'og:type': 'website', 'og:title': meta.title, 'og:description': meta.description, 'og:url': meta.url, 'og:image': meta.image, 'og:image:alt': 'Gigra', 'og:site_name': 'Gigra', 'og:locale': lang === 'en' ? 'en_US' : 'zh_TW' }).map(([property, value]) => `<meta property="${property}" content="${escape(value)}" />`),
        ...Object.entries({ 'twitter:card': 'summary', 'twitter:title': meta.title, 'twitter:description': meta.description, 'twitter:image': meta.image }).map(([name, value]) => `<meta name="${name}" content="${escape(value)}" />`),
        `<script type="application/ld+json">${JSON.stringify(structuredData(lang, page)).replaceAll('<', '\\u003c')}</script>`,
      ].join('\n');
      html = html.replace('</head>', `${tags}\n</head>`);
      const directory = resolve('dist', pathFor(lang, page).slice(1));
      await mkdir(directory, { recursive: true });
      await writeFile(resolve(directory, 'index.html'), html);
      urls.push(meta.url);
    }
  }
  await writeFile('dist/sitemap.xml', sitemap.replace('</urlset>', urls.map(url => `  <url><loc>${url}</loc><lastmod>2026-12-04</lastmod></url>`).join('\n') + '\n</urlset>'));
  console.log(`Prerendered ${urls.length} Gigra pages with localized metadata and sitemap entries.`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
