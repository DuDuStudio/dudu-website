import ecosystem from './ecosystem.json' with { type: 'json' };

export const companyOrigin = 'https://www.dudustudio.monster';
export const duduClawVersion = 'v1.90.0';

export const companyPages = [
  { lang: 'zh-TW', page: 'home', path: '/' },
  { lang: 'en', page: 'home', path: '/en/' },
  { lang: 'zh-TW', page: 'research', path: '/research/' },
  { lang: 'en', page: 'research', path: '/en/research/' },
  { lang: 'zh-TW', page: 'enterprise', path: '/enterprise/' },
  { lang: 'en', page: 'enterprise', path: '/en/enterprise/', noindex: true },
];

export function companyPathFor(lang, page = 'home') {
  const en = lang === 'en';
  if (page === 'research') return en ? '/en/research/' : '/research/';
  if (page === 'enterprise') return en ? '/en/enterprise/' : '/enterprise/';
  return en ? '/en/' : '/';
}

export function matchCompany(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') return { lang: 'zh-TW', page: 'home', path: '/' };
  if (clean === '/en' || clean === '/en/index.html') return { lang: 'en', page: 'home', path: '/en/' };
  if (clean === '/research' || clean === '/research/index.html') {
    return { lang: 'zh-TW', page: 'research', path: '/research/' };
  }
  if (clean === '/en/research' || clean === '/en/research/index.html') {
    return { lang: 'en', page: 'research', path: '/en/research/' };
  }
  if (clean === '/enterprise' || clean === '/enterprise/index.html') {
    return { lang: 'zh-TW', page: 'enterprise', path: '/enterprise/' };
  }
  if (clean === '/en/enterprise' || clean === '/en/enterprise/index.html') {
    return { lang: 'en', page: 'enterprise', path: '/en/enterprise/' };
  }
  return null;
}

// Map retired v2 homepage anchors to their v3 multi-page destinations (zero broken links).
export function resolveLegacyCompanyHash(pathname, hash = '') {
  const matched = matchCompany(pathname);
  if (!matched || matched.page !== 'home') return null;
  const normalized = (hash || '').replace(/^#/, '').toLowerCase();
  if (!normalized) return null;

  const { lang } = matched;
  const en = lang === 'en';
  switch (normalized) {
    case 'divisions':
      return `${companyPathFor(lang, 'home')}#lab-switcher`;
    case 'track-devsec':
      return `${companyPathFor(lang, 'research')}?node=vettalon#architecture-map`;
    case 'track-creative':
      return `${companyPathFor(lang, 'research')}?node=gigra#architecture-map`;
    case 'track-enterprise':
      return en ? '/en/enterprise/#enterprise-scope' : '/enterprise/#enterprise-scope';
    case 'about':
      return `${companyPathFor(lang, 'research')}#principles`;
    case 'contact':
      return en ? '/en/#quick-contact' : '/enterprise/#enterprise-contact';
    default:
      return null;
  }
}

export function companyMetadata(lang, page = 'home') {
  const en = lang === 'en';
  const path = companyPathFor(lang, page);
  const url = `${companyOrigin}${path}`;

  if (page === 'research') {
    const title = en
      ? 'R&D Architecture & Product Map | Dudu Technology Ltd.'
      : '研發架構與技術圖譜｜Dudu Technology Ltd. 嘟嘟數位科技有限公司';
    const description = en
      ? 'Interactive R&D architecture map covering Vettalon offline Rust security, DuDuClaw & DuDuClaw-OS, Gigra Mac DAW, and Harbor Dusk Games.'
      : '嘟嘟數位科技有限公司研發架構與技術圖譜：離線 Rust 資安稽核 Vettalon、本地 AI 員工平台 DuDuClaw 與 DuDuClaw-OS、Gigra Mac DAW 與港暮工作室技術基座。';
    return {
      title,
      description,
      url,
      image: `${companyOrigin}/og.png?v=c1-color-20261016`,
      locale: en ? 'en_US' : 'zh_TW',
      htmlLang: en ? 'en' : 'zh-Hant',
      noindex: false,
      alternates: [
        ['zh-TW', `${companyOrigin}/research/`],
        ['en', `${companyOrigin}/en/research/`],
        ['x-default', `${companyOrigin}/research/`],
      ],
    };
  }

  if (page === 'enterprise') {
    const title = en
      ? 'Enterprise R&D & Contact | Dudu Technology Ltd.'
      : '企業 AI 系統研發合作｜Dudu Technology Ltd. 嘟嘟數位科技有限公司';
    const description = en
      ? 'Direct vendor R&D contact and Taiwan enterprise deployment channels for Dudu Technology Ltd. and Future Corp.'
      : '面向台灣企業提供高可靠性內部系統架構、既有流程現代化與可控 AI 工作流工程諮詢；提供原廠直洽與 DuDuClaw 總經銷 Future Corp 分流。';
    return {
      title,
      description,
      url,
      image: `${companyOrigin}/og.png?v=c1-color-20261016`,
      locale: en ? 'en_US' : 'zh_TW',
      htmlLang: en ? 'en' : 'zh-Hant',
      noindex: en,
      alternates: [
        ['zh-TW', `${companyOrigin}/enterprise/`],
        ['x-default', `${companyOrigin}/enterprise/`],
      ],
    };
  }

  const title = en
    ? 'Dudu Technology Ltd. | Independent Software & AI Systems Studio'
    : 'Dudu Technology Ltd.｜嘟嘟數位科技有限公司：AI 系統、資安工具與專業軟體原廠';
  const description = en
    ? 'Independent software and AI systems studio in Taiwan building Vettalon, DuDuClaw & DuDuClaw-OS, Gigra native Mac DAW, and original interactive works.'
    : '嘟嘟數位科技有限公司（Dudu Technology Ltd.）以系統工程打造可控的 AI 工具與專業軟體，涵蓋 Vettalon、DuDuClaw 與 DuDuClaw-OS、Gigra Mac 原生 DAW、港暮工作室與企業系統研發諮詢。';
  return {
    title,
    description,
    url,
    image: `${companyOrigin}/og.png?v=c1-color-20261016`,
    locale: en ? 'en_US' : 'zh_TW',
    htmlLang: en ? 'en' : 'zh-Hant',
    noindex: false,
    alternates: [
      ['zh-TW', `${companyOrigin}/`],
      ['en', `${companyOrigin}/en/`],
      ['x-default', `${companyOrigin}/`],
    ],
  };
}

export function companyStructuredData(lang, page = 'home') {
  const en = lang === 'en';
  const { legalEntity } = ecosystem;
  const meta = companyMetadata(lang, page);
  const org = {
    '@type': 'Organization',
    '@id': `${companyOrigin}/#organization`,
    name: legalEntity.nameEn,
    legalName: legalEntity.nameZh,
    alternateName: legalEntity.nameZh,
    taxID: legalEntity.taxId,
    url: en ? `${companyOrigin}/en/` : `${companyOrigin}/`,
    logo: `${companyOrigin}/company-mark-512.png`,
    email: legalEntity.legalEmail,
    telephone: legalEntity.companyPhone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: en ? '3F., No. 42, Yixin 2nd Rd., Qianzhen Dist.' : '一心二路42號3樓',
      addressLocality: en ? 'Kaohsiung City' : '高雄市前鎮區',
      postalCode: '806002',
      addressCountry: 'TW',
    },
    description: meta.description,
    sameAs: [legalEntity.githubUrl],
    makesOffer: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'SoftwareApplication',
          name: 'Vettalon',
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'macOS, Linux',
          url: 'https://vettalon.dudustudio.monster/',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'SoftwareApplication',
          name: 'DuDuClaw',
          softwareVersion: duduClawVersion.slice(1),
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'macOS, Linux, Windows',
          url: 'https://duduclaw.dudustudio.monster/',
        },
        offeredBy: {
          '@type': 'Organization',
          name: 'Future Corp',
          legalName: '未來企業股份有限公司',
          url: 'https://www.futurecorp.tw/',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'SoftwareApplication',
          name: 'Gigra',
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'macOS 15+',
          url: en ? `${companyOrigin}/en/gigra/` : `${companyOrigin}/gigra/`,
        },
      },
    ],
  };

  if (page === 'home') {
    return {
      '@context': 'https://schema.org',
      ...org,
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      org,
      {
        '@type': 'WebPage',
        url: meta.url,
        name: meta.title,
        description: meta.description,
        inLanguage: meta.htmlLang,
        publisher: { '@id': `${companyOrigin}/#organization` },
      },
    ],
  };
}

export const companyIconLinks = [
  { rel: 'icon', href: '/favicon.ico?v=c1-color-20261016', sizes: 'any' },
  { rel: 'icon', href: '/favicon-32.png?v=c1-color-20261016', type: 'image/png', sizes: '32x32' },
  { rel: 'icon', href: '/favicon-48.png?v=c1-color-20261016', type: 'image/png', sizes: '48x48' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png?v=c1-color-20261016' },
  { rel: 'manifest', href: '/site.webmanifest?v=c1-color-20261016' },
];

export function applyCompanyMetadata(lang, page = 'home') {
  const meta = companyMetadata(lang, page);
  const root = document.documentElement;
  root.lang = meta.htmlLang;
  root.classList.remove('theme-gigra');
  root.classList.add('theme-corp');
  root.setAttribute('data-site', 'corp');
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
  set('meta[name="robots"]', {
    name: 'robots',
    content: meta.noindex ? 'noindex, follow' : 'index, follow',
  });
  set('link[rel="canonical"]', { rel: 'canonical', href: meta.url });

  document.head.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.remove());
  for (const attrs of [
    { name: 'theme-color', content: '#FFFFFF', media: '(prefers-color-scheme: light)' },
    { name: 'theme-color', content: '#090A0D', media: '(prefers-color-scheme: dark)' },
  ]) {
    const el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.append(el);
  }

  for (const [property, content] of Object.entries({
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
  })) {
    set(`meta[property="${property}"]`, { property, content });
  }

  for (const [name, content] of Object.entries({
    'twitter:card': 'summary_large_image',
    'twitter:title': meta.title,
    'twitter:description': meta.description,
    'twitter:image': meta.image,
  })) {
    set(`meta[name="${name}"]`, { name, content });
  }

  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  for (const [hreflang, href] of meta.alternates) {
    const el = document.createElement('link');
    el.setAttribute('rel', 'alternate');
    el.setAttribute('hreflang', hreflang);
    el.setAttribute('href', href);
    document.head.append(el);
  }

  const current = [
    ...document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]'),
  ];
  const unchanged =
    current.length === companyIconLinks.length &&
    current.every(
      (el, idx) =>
        el.getAttribute('rel') === companyIconLinks[idx].rel &&
        el.getAttribute('href') === companyIconLinks[idx].href,
    );
  if (!unchanged) {
    current.forEach((el) => el.remove());
    for (const attrs of companyIconLinks) {
      const el = document.createElement('link');
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      document.head.append(el);
    }
  }

  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((el) => el.remove());
  const schema = document.createElement('script');
  schema.type = 'application/ld+json';
  schema.textContent = JSON.stringify(companyStructuredData(lang, page));
  document.head.append(schema);
}

export const companyCopy = {
  'zh-TW': {
    skip: '跳到主要內容',
    nav: {
      ariaLabel: '主選單',
      home: '首頁',
      research: '研究圖譜',
      enterprise: '企業研發',
      gigra: 'Gigra',
      switchLabel: 'EN',
      switchLang: 'en',
      menuOpen: '開啟選單',
      menuClose: '關閉選單',
      themeToDark: '切換深色模式',
      themeToLight: '切換淺色模式',
    },
    hero: {
      h1Line1: '以系統工程',
      h1Line2: '造可控軟體',
      lead: '高雄獨立研發原廠。專注離線資安、本地 AI 治理、原生音訊與 3D 民俗互動。',
      ctaPrimary: '啟動研究線實驗台',
      ctaSecondary: '檢視研發架構圖譜',
      versionsLabel: '公開版本索引',
      versions: [
        { name: 'Vettalon', version: 'v0.17.0', note: '離線 Rust 稽核' },
        { name: 'DuDuClaw', version: duduClawVersion, note: '人機共駕平台' },
        { name: 'Gigra', version: '0.4.0', note: 'Apple silicon 封閉私測' },
      ],
    },
    labSwitcher: {
      heading: '研究線活體實驗台',
      lead: '點選四條研究線，直接操作對應的核心機制與安全邊界。',
      tablistLabel: '選擇研究線',
      lines: [
        {
          id: 'vettalon',
          name: 'Vettalon',
          tag: 'AI 資安',
          version: 'v0.17.0',
          tone: 'vettalon',
          oneLiner: '預設 100% 離線的 Rust 單檔稽核工具，掃描 AI Coding Agent 控制面與依賴供應鏈。',
          primaryCta: '前往 Vettalon 官網',
          primaryHref: 'https://vettalon.dudustudio.monster/',
          external: true,
          secondaryCta: 'GitHub 開源倉',
          secondaryHref: 'https://github.com/zhixuli0406/vettalon',
          preview: {
            command: 'vettalon toolchain audit . && vettalon deps-check .',
            replayLabel: '重播離線掃描',
            statusText: 'OFFLINE SIMULATION · ZERO TELEMETRY',
            hint: '點擊下方命中規則檢視修補建議（互動示意）',
            findings: [
              {
                rule: 'ST001',
                severity: 'HIGH',
                target: '.claude/settings.json',
                summary: '偵測到未受限 shell hook 啟動命令',
                fix: '鎖定指令白名單並停用自動外部腳本拉取',
              },
              {
                rule: 'MC001',
                severity: 'MED',
                target: 'mcp.json',
                summary: 'MCP stdio 啟動器未釘選精確套件版本',
                fix: '改為釘選精確版本號或本機驗證二進位檔',
              },
              {
                rule: 'DC001',
                severity: 'HIGH',
                target: 'package.json',
                summary: '比對到疑似 AI 幻覺未宣告幽靈依賴',
                fix: '移除未知套件並核對 lockfile 與官方來源',
              },
            ],
          },
        },
        {
          id: 'duduclaw',
          name: 'DuDuClaw',
          tag: '企業治理',
          version: duduClawVersion,
          tone: 'duduclaw',
          oneLiner: '部署於自有設備的人機共駕 AI 員工平台，搭配 Yocto 隔離專機 DuDuClaw-OS（pre-GA）。',
          primaryCta: '產品與文件（原廠）',
          primaryHref: 'https://duduclaw.dudustudio.monster/',
          external: true,
          secondaryCta: '台灣導入（Future Corp）',
          secondaryHref: 'https://www.futurecorp.tw/',
          tertiaryCta: 'DuDuClaw-OS',
          tertiaryHref: 'https://os.duduclaw.dudustudio.monster/',
          preview: {
            header: '互動流程示意 · ACTION-GATE SIMULATION',
            approveBtn: '核准 1 次',
            denyBtn: '拒絕執行',
            resetBtn: '重置示意',
            stages: [
              { id: 'allow', badge: 'ALLOW', action: 'gmail.compose (草稿)', detail: '只建草稿不自動寄出' },
              { id: 'ask', badge: 'ASK', action: 'mcp.install (新工具)', detail: '暫停等待人工單次核准' },
              { id: 'block', badge: 'BLOCK', action: 'env.secret.exfiltrate', detail: '立即攔截並留痕遮罩' },
            ],
            idleText: '互動模擬預覽 · 僅前端示意三段權限流向，不會簽發真實憑證或寫入紀錄',
            approvedText: '模擬結果：ONCE · 示意單次核准流程（僅前端預覽，未寫入真實紀錄）',
            deniedText: '模擬結果：DENIED · 示意駁回流程，維持原權限邊界',
          },
        },
        {
          id: 'gigra',
          name: 'Gigra',
          tag: 'AI 音訊',
          version: '0.4.0',
          tone: 'gigra',
          oneLiner: '專為 Apple silicon 打造的買斷制 Mac 原生 DAW，AI 結果一律進靜音候選軌。',
          primaryCta: '前往 Gigra 預熱頁',
          primaryHref: '/gigra/',
          external: false,
          secondaryCta: '加入候補名單',
          secondaryHref: '/gigra/waitlist/',
          preview: {
            header: '07A CONSOLE · APPLE SILICON NATIVE',
            modeDry: '原軌 Dry Track',
            modeCandidate: '靜音候選軌 AI Candidate',
            dryNote: '本機原始錄音零覆寫 · macOS 15+ 離線混音',
            candidateNote: 'SoulX / ACE 輸出隔離於獨立靜音軌 · 創作者親手試聽選用',
            footnote: '0.4.0 封閉私測中（build 690）· 含 ToneLab Tech Preview（尚未商轉）',
          },
        },
        {
          id: 'games',
          name: '港暮工作室',
          tag: '互動遊戲',
          version: 'IN DEV',
          tone: 'games',
          oneLiner: '《打狗城隍錄》開發中：以高雄旗津真實海岸地形與老街打造雙線 3D 民俗怪談冒險。',
          primaryCta: '檢視研究圖譜',
          primaryHref: '/research/',
          external: false,
          secondaryCta: null,
          secondaryHref: null,
          preview: {
            header: 'HARBOR DUSK GAMES · CIJIN COAST 3D',
            realmDay: '旗津海港日常',
            realmFog: '濃霧異界侵蝕',
            dayDesc: '真實海岸高程與台灣老街聚落探索，收集民俗線索與地方記憶。',
            fogDesc: '濃霧覆蓋異界化巷弄，依「收服」或「消滅」雙路線推進多結局。',
            status: '內部研發階段 · 尚未開放公開試玩或商店頁',
          },
        },
      ],
    },
    routes: {
      heading: '深入各專屬分頁',
      lead: '依使用場景前往技術架構圖譜、企業研發合作或 Mac 音訊工作站專頁。',
      items: [
        {
          id: 'research',
          code: '01 / RESEARCH',
          title: '研發架構與技術圖譜',
          desc: '操作互動式研發架構圖譜，檢視各線技術基座與開源／商業授權邊界。',
          cta: '開啟研究圖譜',
          href: '/research/',
          accent: 'corp',
        },
        {
          id: 'enterprise',
          code: '02 / ENTERPRISE',
          title: '企業 AI 系統研發合作',
          desc: '承接高可靠性內部系統與可控 AI 工作流工程諮詢，附原廠直洽與 Future Corp 窗口。',
          cta: '前往企業研發頁',
          href: '/enterprise/',
          accent: 'duduclaw',
        },
        {
          id: 'gigra',
          code: '03 / AUDIO',
          title: 'Gigra 07A Console',
          desc: '檢視 0.4.0 實機截圖、零外部後製 A/B 引擎實錄，並登記 2027-03 搶先體驗候補。',
          cta: '前往 Gigra 預熱頁',
          href: '/gigra/',
          accent: 'gigra',
        },
      ],
    },
    quickContact: {
      label: '原廠直洽窗口',
      distributorLabel: 'DuDuClaw 台灣總經銷',
      distributorName: 'Future Corp',
      distributorHref: 'https://www.futurecorp.tw/',
    },
    researchPage: {
      breadcrumb: '首頁 / 研發架構與技術圖譜',
      h1: '研發架構與技術圖譜',
      lead: '點擊架構圖任一研究線節點，即時展開技術基座、開源與商業授權邊界及已驗證現況。',
      principlesHeading: '三項工程邊界原則',
      principlesLead: '所有產品線共享同一套工程信用標準：離線優先、誠實標註現況、清楚區分原廠與經銷權責。',
      principles: [
        {
          title: '離線優先與隱私可控',
          body: '核心工具優先在本機運算並保留檔案於自有設備；跨站官網採無 Cookie Plausible 統計，不設追蹤 Cookie。',
        },
        {
          title: '開源與商業邊界透明',
          body: 'Vettalon 與 DuDuClaw 核心皆以 Apache-2.0 公開檢視；未完成真機驗證或封閉私測狀態一律誠實揭露。',
        },
        {
          title: '原廠研發與總經銷分工',
          body: '嘟嘟數位科技專注產品研發與原廠文件；DuDuClaw 台灣企業導入由總經銷未來企業承接，Vettalon 與 Gigra 原廠直營。',
        },
      ],
    },
    enterprisePage: {
      breadcrumb: '首頁 / 企業 AI 系統研發合作',
      h1: '企業系統與 AI 工程研發合作',
      lead: '面向台灣企業提供高可靠性內部系統設計、既有作業流程現代化與可控 AI 工作流工程整合。',
      capabilitiesHeading: '工程合作範疇',
      scopeLead: '從現行資料流與權限盤點開始，逐案確認部署環境、核准流程與交付驗收。',
      capabilities: [
        {
          code: 'ARC-01',
          title: '核心系統架構與流程現代化',
          body: '評估既有系統瓶頸，重構關鍵資料流與權限模型，提升長期可維護性與稽核透明度。',
        },
        {
          code: 'AI-02',
          title: '可控 AI 工具鏈與權限閘門整合',
          body: '於在地部署或混合雲環境落地權限分級、單次核准與操作留痕，確保敏感資料邊界清楚。',
        },
        {
          code: 'GOV-03',
          title: '個案書面合約與智財權約定',
          body: '所有顧問與研發合作均依專案書面合約明訂交付驗收標準、資安責任與智慧財產權歸屬。',
        },
      ],
      contactHeading: '商務與技術聯絡分流',
      contactLead: '請依需求選擇原廠研發窗口或 DuDuClaw 台灣授權總經銷窗口。',
      vendor: {
        title: '原廠工程直洽（嘟嘟數位科技有限公司）',
        desc: '適用於企業 AI 系統研發諮詢、Vettalon 商業授權、Gigra 相關洽詢、開源技術交流與法務隱私聯繫。',
        emailLabel: '電子郵件',
        phoneLabel: '商務電話',
        githubLabel: '開源程式碼',
        addressLabel: '登記地址',
      },
      reseller: {
        title: 'DuDuClaw 企業導入（台灣授權總經銷）',
        desc: 'DuDuClaw 台灣企業商業授權、顧問導入、教育訓練與在地支援，請直接聯繫官方授權總經銷未來企業股份有限公司（Future Corp）。',
        cta: '前往 Future Corp 官網',
        href: 'https://www.futurecorp.tw/',
      },
    },
    footer: {
      products: '產品線',
      contact: '聯絡方式',
      legal: '法律條款',
      privacy: '隱私權政策',
      terms: '服務條款',
      duduclawPrivacy: 'DuDuClaw Google 資料隱私',
      taxPrefix: '統一編號',
      cookielessNote: '本網站使用無 Cookie 之 Plausible Analytics 統計匿名造訪數據，不設定追蹤 Cookie。',
    },
  },
  en: {
    skip: 'Skip to main content',
    nav: {
      ariaLabel: 'Main navigation',
      home: 'Home',
      research: 'Research',
      enterprise: 'Enterprise',
      gigra: 'Gigra',
      switchLabel: '繁中',
      switchLang: 'zh-TW',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      themeToDark: 'Switch to dark mode',
      themeToLight: 'Switch to light mode',
    },
    hero: {
      h1Line1: 'ENGINEERED',
      h1Line2: 'AI SYSTEMS.',
      lead: 'Independent studio in Taiwan building offline security, local-first AI governance, Mac audio, and 3D folklore.',
      ctaPrimary: 'Launch Lab Switcher',
      ctaSecondary: 'Explore Research Map',
      versionsLabel: 'Public release index',
      versions: [
        { name: 'Vettalon', version: 'v0.17.0', note: 'Offline Rust Audit' },
        { name: 'DuDuClaw', version: duduClawVersion, note: 'Local AI Staff' },
        { name: 'Gigra', version: '0.4.0', note: 'Private Test' },
      ],
    },
    labSwitcher: {
      heading: 'Interactive Research Lab Switcher',
      lead: 'Switch across four research tracks to test each core mechanism and security boundary directly.',
      tablistLabel: 'Select research track',
      lines: [
        {
          id: 'vettalon',
          name: 'Vettalon',
          tag: 'AI Security',
          version: 'v0.17.0',
          tone: 'vettalon',
          oneLiner: '100% offline-default Rust single-binary auditor for AI coding agent configs and supply chains.',
          primaryCta: 'Visit Vettalon',
          primaryHref: 'https://vettalon.dudustudio.monster/',
          external: true,
          secondaryCta: 'Source on GitHub',
          secondaryHref: 'https://github.com/zhixuli0406/vettalon',
          preview: {
            command: 'vettalon toolchain audit . && vettalon deps-check .',
            replayLabel: 'Replay Offline Audit',
            statusText: 'OFFLINE SIMULATION · ZERO TELEMETRY',
            hint: 'Click any matched rule below to inspect remediation (interactive preview)',
            findings: [
              {
                rule: 'ST001',
                severity: 'HIGH',
                target: '.claude/settings.json',
                summary: 'Unrestricted shell hook execution detected',
                fix: 'Pin explicit command allowlist and disable remote fetch hooks',
              },
              {
                rule: 'MC001',
                severity: 'MED',
                target: 'mcp.json',
                summary: 'Unpinned package runner in MCP stdio launcher config',
                fix: 'Pin exact immutable package version or verified local binary',
              },
              {
                rule: 'DC001',
                severity: 'HIGH',
                target: 'package.json',
                summary: 'Suspected slopsquatting / undeclared ghost dependency',
                fix: 'Remove unknown package and verify lockfile integrity',
              },
            ],
          },
        },
        {
          id: 'duduclaw',
          name: 'DuDuClaw',
          tag: 'Governance',
          version: duduClawVersion,
          tone: 'duduclaw',
          oneLiner: 'Local-first human-in-the-loop AI staff platform paired with Yocto DuDuClaw-OS (pre-GA).',
          primaryCta: 'Product & Docs',
          primaryHref: 'https://duduclaw.dudustudio.monster/',
          external: true,
          secondaryCta: 'Taiwan Rollout (Future Corp)',
          secondaryHref: 'https://www.futurecorp.tw/',
          tertiaryCta: 'DuDuClaw-OS',
          tertiaryHref: 'https://os.duduclaw.dudustudio.monster/',
          preview: {
            header: 'INTERACTIVE SIMULATION · ACTION-GATE PREVIEW',
            approveBtn: 'Approve Once',
            denyBtn: 'Deny',
            resetBtn: 'Reset Preview',
            stages: [
              { id: 'allow', badge: 'ALLOW', action: 'gmail.compose (draft)', detail: 'Creates draft only, never auto-sends' },
              { id: 'ask', badge: 'ASK', action: 'mcp.install (3rd-party)', detail: 'Paused for explicit human single grant' },
              { id: 'block', badge: 'BLOCK', action: 'env.secret.exfiltrate', detail: 'Blocked and redacted in local audit log' },
            ],
            idleText: 'Interactive frontend simulation · previews three-stage policy only, writes no real records',
            approvedText: 'SIMULATED: ONCE · Preview of single-use approval flow (no real grant issued)',
            deniedText: 'SIMULATED: DENIED · Preview of denied execution keeping original boundary',
          },
        },
        {
          id: 'gigra',
          name: 'Gigra',
          tag: 'Mac Audio',
          version: '0.4.0',
          tone: 'gigra',
          oneLiner: 'One-time-purchase native Apple silicon DAW where optional AI renders land on muted candidate tracks.',
          primaryCta: 'Explore Gigra Preview',
          primaryHref: '/en/gigra/',
          external: false,
          secondaryCta: 'Join Waitlist',
          secondaryHref: '/en/gigra/waitlist/',
          preview: {
            header: '07A CONSOLE · APPLE SILICON NATIVE',
            modeDry: 'Dry Track (Original)',
            modeCandidate: 'AI Candidate (Muted)',
            dryNote: 'Local original recording untouched · macOS 15+ offline mixing',
            candidateNote: 'SoulX / ACE output isolated on a muted lane for musician review',
            footnote: '0.4.0 private testing (build 690) · includes ToneLab Tech Preview (unreleased)',
          },
        },
        {
          id: 'games',
          name: 'Harbor Dusk Games',
          tag: 'Interactive',
          version: 'IN DEV',
          tone: 'games',
          oneLiner: 'Original 3D Taiwanese folklore adventure set across Cijin, Kaohsiung with dual-realm branching endings.',
          primaryCta: 'View Research Map',
          primaryHref: '/en/research/',
          external: false,
          secondaryCta: null,
          secondaryHref: null,
          preview: {
            header: 'HARBOR DUSK GAMES · CIJIN COAST 3D',
            realmDay: 'Daylight Cijin Harbor',
            realmFog: 'Spirit Fog Intrusion',
            dayDesc: 'Real coastal terrain and old street exploration gathering local folklore clues.',
            fogDesc: 'Fog-drenched spirit realm progressing through dual pacify or exorcise endings.',
            status: 'Internal development · no public demo or store page yet',
          },
        },
      ],
    },
    routes: {
      heading: 'Focused Product & Architecture Pages',
      lead: 'Navigate directly to our architecture map or native Mac audio workstation preview.',
      items: [
        {
          id: 'research',
          code: '01 / RESEARCH',
          title: 'R&D Architecture & Product Map',
          desc: 'Inspect the interactive R&D architecture graph, open-core boundaries, and verified substrates.',
          cta: 'Open Research Map',
          href: '/en/research/',
          accent: 'corp',
        },
        {
          id: 'gigra',
          code: '02 / AUDIO',
          title: 'Gigra 07A Console',
          desc: 'Explore 0.4.0 workspace captures, unmastered A/B engine demos, and the March 2027 waitlist.',
          cta: 'Visit Gigra Preview',
          href: '/en/gigra/',
          accent: 'gigra',
        },
      ],
    },
    quickContact: {
      label: 'Direct Vendor Contact',
      distributorLabel: 'DuDuClaw Taiwan Distributor',
      distributorName: 'Future Corp',
      distributorHref: 'https://www.futurecorp.tw/',
    },
    researchPage: {
      breadcrumb: 'Home / R&D Architecture & Product Map',
      h1: 'R&D Architecture & Product Map',
      lead: 'Click any track node in the architecture graph to inspect its substrate, licensing boundary, and verification status.',
      principlesHeading: 'Three Engineering Boundaries',
      principlesLead: 'Every track shares the same verifiable standard: offline-first compute, honest status labels, and explicit vendor roles.',
      principles: [
        {
          title: 'Offline-first and verifiable privacy',
          body: 'Core tools compute locally on your own hardware. All sites run cookieless Plausible Analytics with zero tracking cookies.',
        },
        {
          title: 'Transparent open-core boundaries',
          body: 'Vettalon and DuDuClaw ship Apache-2.0 cores with explicit commercial boundaries and honest pre-GA / private-test disclosures.',
        },
        {
          title: 'Clear vendor and distributor roles',
          body: 'Dudu Technology Ltd. maintains core R&D and docs; Future Corp handles DuDuClaw Taiwan rollouts while Vettalon and Gigra are direct.',
        },
      ],
    },
    enterprisePage: {
      breadcrumb: 'Home / Enterprise R&D & Contact',
      h1: 'Direct Vendor & Taiwan Enterprise Channels',
      lead: 'Enterprise system advisory is scoped per written contract in Taiwan; international visitors can reach the engineering vendor directly below.',
      capabilitiesHeading: 'Engagement Scope (Taiwan)',
      scopeLead: 'Each engagement starts with a review of data flows and permissions, followed by agreement on deployment, approvals and acceptance criteria.',
      capabilities: [
        {
          code: 'ARC-01',
          title: 'Reliable Internal Architecture',
          body: 'Architecture review and workflow modernization focused on auditability and long-term maintainability.',
        },
        {
          code: 'AI-02',
          title: 'Controlled AI Toolchain Integration',
          body: 'Local or hybrid AI workflow engineering with explicit approval gates and data boundaries.',
        },
        {
          code: 'GOV-03',
          title: 'Written Contract & IP Clarity',
          body: 'Deliverables, security boundaries, and intellectual property terms are defined per written contract.',
        },
      ],
      contactHeading: 'Direct Contact & Distributor Routing',
      contactLead: 'Contact Dudu Technology Ltd. directly for technical inquiries, or Future Corp for DuDuClaw deployment in Taiwan.',
      vendor: {
        title: 'Direct Vendor Contact (Dudu Technology Ltd.)',
        desc: 'For Vettalon commercial licensing, Gigra inquiries, open-source collaboration, legal/privacy matters, or Taiwan R&D advisory.',
        emailLabel: 'Email',
        phoneLabel: 'Phone',
        githubLabel: 'GitHub',
        addressLabel: 'Registered Address',
      },
      reseller: {
        title: 'DuDuClaw Enterprise Deployment (Taiwan)',
        desc: 'Enterprise licensing, onboarding, and local support for DuDuClaw in Taiwan are provided by authorized distributor Future Corp.',
        cta: 'Visit Future Corp',
        href: 'https://www.futurecorp.tw/',
      },
    },
    footer: {
      products: 'Products',
      contact: 'Contact',
      legal: 'Legal',
      privacy: 'Privacy Policy (zh-TW)',
      terms: 'Terms of Service (zh-TW)',
      duduclawPrivacy: 'DuDuClaw Google Data Privacy',
      taxPrefix: 'Tax ID',
      cookielessNote: 'This site uses cookieless Plausible Analytics for aggregate traffic measurement with no tracking cookies.',
    },
  },
};
