import content from './content.json';

export const origin = 'https://www.dudustudio.monster';
export const pages = ['', 'features', 'features/ai', 'pricing', 'waitlist', 'release-notes', 'manual'];
export const pathFor = (lang, page = '') => `${lang === 'en' ? '/en' : ''}/gigra${page ? `/${page}` : ''}/`;
export function matchGigra(pathname) {
  const path = pathname.replace(/\/+$/, '');
  const match = path.match(/^(\/en)?\/gigra(?:\/(.*))?$/);
  return match ? { lang: match[1] ? 'en' : 'zh-TW', page: match[2] || '' } : null;
}
export const labels = {
  'zh-TW': ['首頁', '功能', '人和 AI 一起改歌', '價格', '候補名單', '版本紀錄', '使用手冊'],
  en: ['Home', 'Features', 'Working on a song with AI', 'Pricing', 'Waitlist', 'Release notes', 'User manual'],
};
export function metadata(lang, page) {
  const en = lang === 'en';
  const index = pages.indexOf(page);
  const title = index === 0 ? (en ? 'Gigra | Lightweight music production for Mac' : 'Gigra 吉格拉｜輕量的 Mac 錄音編曲軟體') : `Gigra | ${index < 0 ? (en ? 'Page not found' : '找不到頁面') : labels[lang][index]}`;
  const descriptions = en ? [
    'Write, record and arrange on your Mac. A 64 × 200 project peaks at about 315 MB. Work with AI, keep every version. US$99.99 once.',
    'Recording, MIDI, mixing, automation, instruments and video scoring. All in Gigra, with a lightweight playback engine.',
    'Listen, say what sounds off, get a suggestion, choose and compare. Working on a song with AI uses no Gigra credits.',
    'Gigra costs US$99.99 once, with free 1.x updates. AI collaboration uses no Gigra credits. Optional cloud AI credits start at NT$150.',
    'Gigra is coming soon for macOS 15 or later. The waitlist and download are not open yet.',
    'What changed in Gigra 0.2.0: AI collaboration, version lane, score editor, clip launcher, macros and MCP proposals. Version 0.3.0 is upcoming.',
    'Get started with Gigra, follow the five-step AI collaboration flow, connect an MCP client and check system requirements.',
  ] : [
    '在 Mac 上寫歌、錄音、編曲，AI 幫你改到對為止。64 軌 × 200 個區段記憶體峰值約 315 MB。買斷 NT$3,490。',
    'Gigra 完整錄音編曲功能：錄音、MIDI、混音、自動化、內建樂器、影片配樂與匯出，搭配輕量播放引擎。',
    '聽、說、AI 提出改法、你選、對照聽。人和 AI 一起改歌免費，不扣 Gigra 點數，每一次修改都留版本。',
    'Gigra 買斷 NT$3,490，1.x 更新免費。人和 AI 一起改歌不扣點數，選用雲端 AI 點數 NT$150 起。',
    'Gigra 即將推出，支援 macOS 15 以上。候補登記與下載尚未開放。',
    'Gigra 0.2.0 更新：AI 協作、版本軌、樂譜編輯器、片段格、巨集與 MCP 提案。0.3.0 即將推出。',
    '從 Gigra 入門、五步驟 AI 協作，到 Claude Desktop、Claude Code、Codex 的 MCP 設定與系統需求。',
  ];
  return { title, description: descriptions[index] || (en ? 'This Gigra page could not be found.' : '找不到這個 Gigra 頁面。'), url: origin + pathFor(lang, page), image: origin + '/gigra/icon.svg', noindex: index < 0 };
}
export function faqFor(lang) {
  const en = lang === 'en';
  const extra = en ? ['Does working on a song with AI cost credits?', 'No. This collaboration flow is free and uses no Gigra credits. Lyric and mix suggestions use your own AI provider API key; that provider may charge separately. Cloud audio generation uses credits.'] : ['人和 AI 一起改歌會扣點數嗎？', '不會。這套協作流程免費，不扣 Gigra 點數。歌詞與混音建議使用你自己的 AI 服務 API 金鑰，該服務可能另行收費。雲端音訊生成才使用點數。'];
  return [extra, ...content[lang].faq].map(([question, answer], index) => [question,
    index === 6 ? (en ? 'Gigra-specific terms of sale and refund rules: TBC. Failed cloud AI jobs cost no credits.' : 'Gigra 專用銷售條款與退款規則：待確認。雲端 AI 工作失敗不扣點。') :
    index === 7 ? (en ? 'You can use generated audio in your work subject to model usage policies. Gigra-specific terms of sale: TBC.' : '可用於自己的作品，請遵守相關模型使用政策。Gigra 專用銷售條款：待確認。') :
    index === 8 ? (en ? 'Cloud AI uses submitted content to complete that job, without using your recordings or lyrics for training. Gigra-specific privacy policy: TBC.' : '雲端 AI 只用你送出的內容完成那一次工作，不用錄音和歌詞訓練模型。Gigra 專用隱私權政策：待確認。') : answer,
  ]);
}
export function structuredData(lang, page) {
  const en = lang === 'en';
  const graph = [{
    '@type': 'SoftwareApplication', name: 'Gigra', operatingSystem: 'macOS 15+', applicationCategory: 'MultimediaApplication',
    url: origin + pathFor(lang), description: metadata(lang, '').description,
    author: { '@type': 'Organization', name: 'Dudu Technology Ltd.' },
    offers: { '@type': 'Offer', price: en ? '99.99' : '3490', priceCurrency: en ? 'USD' : 'TWD', availability: 'https://schema.org/OutOfStock', description: en ? 'Coming soon. Purchase and downloads are not open.' : '即將推出，購買與下載尚未開放。' },
  }];
  graph.push({ '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Gigra', item: origin + pathFor(lang) },
    ...(page && pages.includes(page) ? [{ '@type': 'ListItem', position: 2, name: labels[lang][pages.indexOf(page)], item: origin + pathFor(lang, page) }] : []),
  ] });
  if (page === 'pricing') graph.push({ '@type': 'FAQPage', mainEntity: faqFor(lang).map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) });
  return { '@context': 'https://schema.org', '@graph': graph };
}
export function applyMetadata(lang, page) {
  const meta = metadata(lang, page);
  document.documentElement.lang = lang;
  document.title = meta.title;
  const set = (selector, attrs) => {
    let el = document.head.querySelector(selector);
    if (!el) { el = document.createElement(selector.startsWith('link') ? 'link' : 'meta'); document.head.append(el); }
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  };
  set('meta[name="description"]', { name: 'description', content: meta.description });
  set('meta[name="title"]', { name: 'title', content: meta.title });
  set('meta[name="robots"]', { name: 'robots', content: meta.noindex ? 'noindex, follow' : 'index, follow' });
  set('link[rel="canonical"]', { rel: 'canonical', href: meta.url });
  for (const [property, content] of Object.entries({ 'og:title': meta.title, 'og:description': meta.description, 'og:url': meta.url, 'og:image': meta.image, 'og:image:alt': 'Gigra', 'og:locale': lang === 'en' ? 'en_US' : 'zh_TW', 'og:site_name': 'Gigra', 'og:type': 'website' })) set(`meta[property="${property}"]`, { property, content });
  document.head.querySelectorAll('meta[property="og:image:width"], meta[property="og:image:height"]').forEach(el => el.remove());
  for (const [name, content] of Object.entries({ 'twitter:card': 'summary', 'twitter:title': meta.title, 'twitter:description': meta.description, 'twitter:image': meta.image })) set(`meta[name="${name}"]`, { name, content });
  for (const alternate of ['zh-TW', 'en', 'x-default']) set(`link[hreflang="${alternate}"]`, { rel: 'alternate', hreflang: alternate, href: origin + pathFor(alternate === 'en' ? 'en' : 'zh-TW', page) });
  set('link[rel="icon"]', { rel: 'icon', type: 'image/svg+xml', href: '/gigra/icon.svg' });
  // Replace the entry page's schema when navigating between locales or pages.
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach(el => el.remove());
  const schema = document.createElement('script');
  schema.type = 'application/ld+json';
  schema.textContent = JSON.stringify(structuredData(lang, page));
  document.head.append(schema);
}
