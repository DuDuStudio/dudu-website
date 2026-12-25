import content from './content.json' with { type: 'json' };
import ecosystem from '../data/ecosystem.json' with { type: 'json' };

export const origin = 'https://www.dudustudio.monster';
// Approved 07A Console app icon and 1200x630 OG image.
const iconVersion = '?v=07a-console-20261222';

export const icons = {
  svg: `/gigra/icon.svg${iconVersion}`,
  png32: `/gigra/icon-32.png${iconVersion}`,
  touch: `/gigra/icon-180.png${iconVersion}`,
  share: `/gigra/og-1200x630.png${iconVersion}`,
  shareWidth: 1200,
  shareHeight: 630,
  manifest: `/gigra/site.webmanifest${iconVersion}`,
};

export const iconLinks = [
  { rel: 'icon', type: 'image/png', sizes: '32x32', href: icons.png32 },
  { rel: 'icon', type: 'image/svg+xml', href: icons.svg },
  { rel: 'apple-touch-icon', href: icons.touch },
  { rel: 'manifest', href: icons.manifest },
];

export const pages = [
  '',
  'features',
  'features/ai',
  'pricing',
  'waitlist',
  'release-notes',
  'manual',
  'privacy',
  'terms',
  'refund',
  'waitlist/confirm',
  'waitlist/unsubscribe',
];

export const isWaitlistAction = (page) => page === 'waitlist/confirm' || page === 'waitlist/unsubscribe';

export const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

export const pathFor = (lang, page = '') =>
  `${lang === 'en' ? '/en' : ''}/gigra${page ? `/${page}` : ''}/`;

export function extractUtmSearch(search = '') {
  if (typeof search !== 'string' || !search) return '';
  const input = new URLSearchParams(search);
  const filtered = new URLSearchParams();
  for (const key of utmKeys) {
    if (!input.has(key)) continue;
    const value = input.get(key).replace(/\p{Cc}/gu, '').trim().slice(0, 200);
    if (value) filtered.set(key, value);
  }
  const qs = filtered.toString();
  return qs ? `?${qs}` : '';
}

export function waitlistPathWithUtm(lang, search = '') {
  const base = pathFor(lang, 'waitlist');
  const qs = extractUtmSearch(search);
  return qs ? `${base}${qs}` : base;
}

export function matchGigra(pathname) {
  const path = pathname.replace(/\/+$/, '');
  const match = path.match(/^(\/en)?\/gigra(?:\/(.*))?$/);
  if (!match) return null;
  const rawPage = match[2] || '';
  const page =
    rawPage === 'waitlist/confirm/index.html'
      ? 'waitlist/confirm'
      : rawPage === 'waitlist/unsubscribe/index.html'
        ? 'waitlist/unsubscribe'
        : rawPage;
  return { lang: match[1] ? 'en' : 'zh-TW', page };
}

export function isKnownGigraPath(pathname) {
  const matched = matchGigra(pathname);
  return Boolean(matched && pages.includes(matched.page));
}

export function resolveWaitlistActionToken(pathname, search = '', hash = '') {
  const matched = matchGigra(pathname);
  if (!matched || !isWaitlistAction(matched.page)) return undefined;
  return (
    new URLSearchParams(search).get('token') ??
    new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash).get('token') ??
    ''
  );
}

export const labels = {
  'zh-TW': [
    '首頁',
    '功能',
    '人和 AI 一起改歌',
    '價格',
    '候補名單',
    '版本紀錄',
    '使用手冊',
    '隱私權政策',
    '服務與銷售條款',
    '退款政策',
    '確認候補名單登記',
    '退訂並刪除候補名單資料',
  ],
  en: [
    'Home',
    'Features',
    'Working on a song with AI',
    'Pricing',
    'Waitlist',
    'Release notes',
    'User manual',
    'Privacy Policy',
    'Terms of Service & Sale',
    'Refund Policy',
    'Confirm waitlist signup',
    'Unsubscribe and delete waitlist data',
  ],
};

export function metadata(lang, page) {
  const en = lang === 'en';
  const index = pages.indexOf(page);
  const title =
    index === 0
      ? en
        ? 'Gigra | Native Mac DAW with Human-Led AI'
        : 'Gigra 吉格拉｜AI 與人類協作的 Mac 原生 DAW'
      : `Gigra | ${index < 0 ? (en ? 'Page not found' : '找不到頁面') : labels[lang][index]}`;

  const descriptions = en
    ? [
        'Native Apple silicon Mac DAW with local-first multitrack mixing and optional cloud AI on muted candidate tracks. One-time US$99.99; paid early access previewed for March 2027 at NT$2,490.',
        'Multitrack recording, MIDI, mixing, automation, instruments, video scoring and AI collaboration in a native Apple silicon Mac DAW.',
        'Listen, describe, get a targeted proposal, choose and compare. Timeline AI collaboration uses no Gigra credits.',
        'One-time US$99.99 (NT$3,490) with free 1.x updates, 30-day trial (7-day offline), 3 Macs and 90-day offline license grace. Founder price NT$2,490 previewed for March 2027.',
        'Gigra paid early access is previewed for March 2027 for Apple silicon Macs on macOS 15+. Join the waitlist for launch and testing updates.',
        'Gigra 0.4.0 private testing status and 0.2.0 release notes: AI collaboration, score editor, clip launcher and gigra-mcp.',
        'Get started with Gigra, follow the five-step AI workflow, connect Claude Code / Codex / Claude Desktop via gigra-mcp, and check Mac requirements.',
        'Gigra Privacy Policy: local-first projects, no model training, RunPod US-IL-1 cloud AI processing boundary, and cookieless website analytics.',
        'Gigra Terms of Service & Sale: perpetual license, 30-day trial, 3 Macs, 90-day offline grace, private testing notice and Kaohsiung court jurisdiction.',
        'Gigra Refund Policy: 30-day try-before-you-buy, Polar MoR processing, automatic failed-job credit refunds and private testing notice.',
        'Confirm your Gigra waitlist signup.',
        'Unsubscribe and permanently delete your Gigra waitlist entry.',
      ]
    : [
        '為 Apple silicon 打造的 Mac 原生買斷制 DAW：本機離線多軌編曲混音，選配雲端 AI 結果一律放入靜音候選軌。2027 年 3 月搶先體驗預告創始價 NT$2,490。',
        'Gigra 完整功能：多軌錄音、MIDI、混音、自動化、內建樂器、影片配樂、匯出與輕量原生播放架構。',
        '聽、說、AI 提出改法、你選、對照聽。人和 AI 一起改歌不扣 Gigra 點數，由你掌握最終版本。',
        'Gigra 買斷 NT$3,490（US$99.99），1.x 更新免費、30 天試用（含 7 天離線試用）、3 台 Mac、90 天授權離線寬限；2027-03 搶先體驗預告創始價 NT$2,490。',
        'Gigra 付費搶先體驗預告 2027 年 3 月開放，僅支援 Apple silicon Mac 與 macOS 15+。加入候補名單以接收上市與測試通知。',
        'Gigra 0.4.0 封閉私測進度與 0.2.0 版本紀錄：AI 協作、樂譜編輯器、片段格與 gigra-mcp。',
        '從 Gigra 入門、五步驟 AI 協作，到 Claude Code、Codex、Claude Desktop 的 gigra-mcp 連線設定與系統需求。',
        'Gigra 隱私權政策：本機專案優先、不拿音訊訓練模型、美國伊利諾州 RunPod（US-IL-1）雲端處理邊界與無 Cookie 網站統計說明。',
        'Gigra 服務與銷售條款：買斷授權、30 天試用、3 台 Mac、90 天授權離線寬限、私測宣告與臺灣高雄地方法院管轄約定。',
        'Gigra 退款政策：先試用再購買、Polar 登錄商退款原則、失敗自動退點與私測階段尚未收費宣告。',
        '確認加入 Gigra 候補名單。',
        '退訂並永久刪除 Gigra 候補名單資料。',
      ];

  return {
    title,
    description:
      descriptions[index] || (en ? 'This Gigra page could not be found.' : '找不到這個 Gigra 頁面。'),
    url: origin + pathFor(lang, page),
    image: origin + icons.share,
    noindex: index < 0 || isWaitlistAction(page),
  };
}

export function faqFor(lang) {
  return content[lang].faq;
}

function organizationSchema(lang) {
  const en = lang === 'en';
  const { legalEntity } = ecosystem;
  return {
    '@type': 'Organization',
    name: legalEntity.nameEn,
    legalName: legalEntity.nameZh,
    alternateName: legalEntity.nameZh,
    taxID: legalEntity.taxId,
    url: legalEntity.companyUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: en ? '3F., No. 42, Yixin 2nd Rd., Qianzhen Dist.' : '一心二路42號3樓',
      addressLocality: en ? 'Kaohsiung City' : '高雄市前鎮區',
      postalCode: '806002',
      addressCountry: 'TW',
    },
  };
}

export function structuredData(lang, page) {
  const organization = organizationSchema(lang);
  const graph = [
    {
      '@type': 'SoftwareApplication',
      name: 'Gigra',
      operatingSystem: 'macOS 15+ (Apple silicon)',
      applicationCategory: 'MultimediaApplication',
      url: origin + pathFor(lang),
      description: metadata(lang, '').description,
      author: organization,
      publisher: organization,
    },
  ];
  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Gigra', item: origin + pathFor(lang) },
      ...(page && pages.includes(page)
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: labels[lang][pages.indexOf(page)],
              item: origin + pathFor(lang, page),
            },
          ]
        : []),
    ],
  });
  if (page === 'pricing') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqFor(lang).map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function applyMetadata(lang, page) {
  const meta = metadata(lang, page);
  const root = document.documentElement;
  root.lang = lang === 'en' ? 'en' : 'zh-Hant';
  root.classList.remove('theme-corp');
  root.classList.add('theme-gigra');
  root.setAttribute('data-site', 'gigra');
  document.title = meta.title;

  const set = (selector, attrs) => {
    let el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
      document.head.append(el);
    }
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  };

  set('meta[name="description"]', { name: 'description', content: meta.description });
  set('meta[name="title"]', { name: 'title', content: meta.title });
  set('meta[name="robots"]', { name: 'robots', content: meta.noindex ? 'noindex, nofollow' : 'index, follow' });
  set('link[rel="canonical"]', { rel: 'canonical', href: meta.url });

  // Enforce 07A Console dark theme-color on all Gigra pages.
  document.head.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.remove());
  const themeColor = document.createElement('meta');
  themeColor.setAttribute('name', 'theme-color');
  themeColor.setAttribute('content', '#161A20');
  document.head.append(themeColor);

  for (const [property, value] of Object.entries({
    'og:title': meta.title,
    'og:description': meta.description,
    'og:url': meta.url,
    'og:image': meta.image,
    'og:image:width': String(icons.shareWidth),
    'og:image:height': String(icons.shareHeight),
    'og:image:alt': 'Gigra: Native Mac DAW with Human-Led AI',
    'og:locale': lang === 'en' ? 'en_US' : 'zh_TW',
    'og:site_name': 'Gigra',
    'og:type': 'website',
  })) {
    set(`meta[property="${property}"]`, { property, content: value });
  }

  for (const [name, value] of Object.entries({
    'twitter:card': 'summary_large_image',
    'twitter:title': meta.title,
    'twitter:description': meta.description,
    'twitter:image': meta.image,
  })) {
    set(`meta[name="${name}"]`, { name, content: value });
  }

  for (const alternate of ['zh-TW', 'en', 'x-default']) {
    set(`link[hreflang="${alternate}"]`, {
      rel: 'alternate',
      hreflang: alternate,
      href: origin + pathFor(alternate === 'en' ? 'en' : 'zh-TW', page),
    });
  }

  const current = [
    ...document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]'),
  ];
  const unchanged =
    current.length === iconLinks.length &&
    current.every(
      (el, index) =>
        el.getAttribute('rel') === iconLinks[index].rel &&
        el.getAttribute('href') === iconLinks[index].href,
    );
  if (!unchanged) {
    current.forEach((el) => el.remove());
    for (const attrs of iconLinks) {
      const el = document.createElement('link');
      Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
      document.head.append(el);
    }
  }

  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((el) => el.remove());
  const schema = document.createElement('script');
  schema.type = 'application/ld+json';
  schema.textContent = JSON.stringify(structuredData(lang, page));
  document.head.append(schema);
}
