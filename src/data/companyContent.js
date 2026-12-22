import ecosystem from './ecosystem.json';

export const companyOrigin = 'https://www.dudustudio.monster';

export const companyPages = [
  { lang: 'zh-TW', path: '/' },
  { lang: 'en', path: '/en/' },
];

export function matchCompany(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/en') return { lang: 'en', path: '/en/' };
  if (clean === '/' || clean === '/index.html') return { lang: 'zh-TW', path: '/' };
  return null;
}

export function companyMetadata(lang) {
  const en = lang === 'en';
  const url = en ? `${companyOrigin}/en/` : `${companyOrigin}/`;
  const title = en
    ? 'Dudu Technology Ltd. | Independent Software & AI Systems Studio'
    : 'Dudu Technology Ltd.｜嘟嘟數位科技有限公司 — AI 系統、資安工具與專業軟體原廠';
  const description = en
    ? 'Independent software and AI systems studio in Taiwan building Vettalon, DuDuClaw & DuDuClaw-OS, Gigra native Mac DAW, and original interactive works.'
    : '嘟嘟數位科技有限公司（Dudu Technology Ltd.）以系統工程打造可控的 AI 工具與專業軟體，涵蓋 Vettalon、DuDuClaw 與 DuDuClaw-OS、Gigra Mac 原生 DAW、獨立遊戲實驗室與企業系統研發諮詢。';
  return {
    title,
    description,
    url,
    image: `${companyOrigin}/og.png?v=c1-color-20261016`,
    locale: en ? 'en_US' : 'zh_TW',
    htmlLang: en ? 'en' : 'zh-Hant',
  };
}

export function companyStructuredData(lang) {
  const en = lang === 'en';
  const { legalEntity } = ecosystem;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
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
    description: companyMetadata(lang).description,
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
}

export const companyIconLinks = [
  { rel: 'icon', href: '/favicon.ico?v=c1-color-20261016', sizes: 'any' },
  { rel: 'icon', href: '/favicon-32.png?v=c1-color-20261016', type: 'image/png', sizes: '32x32' },
  { rel: 'icon', href: '/favicon-48.png?v=c1-color-20261016', type: 'image/png', sizes: '48x48' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png?v=c1-color-20261016' },
  { rel: 'manifest', href: '/site.webmanifest?v=c1-color-20261016' },
];

export function applyCompanyMetadata(lang) {
  const meta = companyMetadata(lang);
  document.documentElement.lang = meta.htmlLang;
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
  set('meta[name="robots"]', { name: 'robots', content: 'index, follow' });
  set('link[rel="canonical"]', { rel: 'canonical', href: meta.url });

  // Restore company light/dark theme-color tags when navigating back from Gigra.
  document.head.querySelectorAll('meta[name="theme-color"]').forEach(el => el.remove());
  for (const attrs of [
    { name: 'theme-color', content: '#F5F4F0', media: '(prefers-color-scheme: light)' },
    { name: 'theme-color', content: '#0B1E33', media: '(prefers-color-scheme: dark)' },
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

  for (const [hreflang, href] of [
    ['zh-TW', `${companyOrigin}/`],
    ['en', `${companyOrigin}/en/`],
    ['x-default', `${companyOrigin}/`],
  ]) {
    set(`link[hreflang="${hreflang}"]`, { rel: 'alternate', hreflang, href });
  }

  const current = [...document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')];
  const unchanged =
    current.length === companyIconLinks.length &&
    current.every((el, idx) => el.getAttribute('rel') === companyIconLinks[idx].rel && el.getAttribute('href') === companyIconLinks[idx].href);
  if (!unchanged) {
    current.forEach(el => el.remove());
    for (const attrs of companyIconLinks) {
      const el = document.createElement('link');
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      document.head.append(el);
    }
  }

  document.head.querySelectorAll('script[type="application/ld+json"]').forEach(el => el.remove());
  const schema = document.createElement('script');
  schema.type = 'application/ld+json';
  schema.textContent = JSON.stringify(companyStructuredData(lang));
  document.head.append(schema);
}

export const companyCopy = {
  'zh-TW': {
    skip: '跳到主要內容',
    nav: {
      ariaLabel: '主選單',
      divisions: '產品與實驗室',
      about: '研發與合作',
      contact: '聯絡',
      switchLabel: 'EN',
      switchHref: '/en/',
      switchLang: 'en',
      menuOpen: '開啟選單',
      menuClose: '關閉選單',
    },
    hero: {
      eyebrow: 'AI-NATIVE SOFTWARE & SYSTEMS STUDIO',
      h1: '以系統工程打造可控的 AI 工具與專業軟體',
      lead: '嘟嘟數位科技有限公司（Dudu Technology Ltd.）專注於離線優先資安、原生 AI 系統、專業音訊工具與原創互動作品，所有產品皆清楚標示技術邊界與授權範圍。',
      ctaPrimary: '探索三大事業線',
      ctaSecondary: '商務與研發聯絡',
      panelLabel: '事業線總覽',
      panelItems: [
        { code: '01', name: 'AI 系統與資安工具', detail: 'Vettalon · DuDuClaw · DuDuClaw-OS', href: '#track-devsec', accent: 'teal' },
        { code: '02', name: '創意科技與互動娛樂', detail: 'Gigra (DAW) · 港暮工作室', href: '#track-creative', accent: 'mint' },
        { code: '03', name: '企業系統與 AI 工程研發', detail: '高可靠性內部系統與 AI 工作流整合', href: '#track-enterprise', accent: 'silver' },
      ],
    },
    divisions: {
      eyebrow: 'DIVISIONS & LABS',
      heading: '三大事業線與研發實驗室',
      lead: '依照不同領域與使用者需求分流：開發者資安工具、企業 AI 系統、專業音訊創作與原創互動作品各自維持純淨的產品脈絡。',
      trackA: {
        id: 'track-devsec',
        tag: '板塊 A · AI 系統與資安工具',
        title: '開發者資安與企業原生 AI 系統',
        vettalon: {
          name: 'Vettalon',
          subtitle: '100% 離線 Rust 單檔 AI Coding Agent 控制面與程式碼資安稽核',
          desc: '以確定性規則在開啟陌生專案前稽核 AI Coding Agent 設定與程式碼風險，並支援多模型對抗式覆核降低誤報。預設於本機執行掃描；deep 模式接雲端模型時僅送至使用者自選廠商，全用本機 Ollama 則完全不出本機。',
          tiers: [
            { label: 'Open Source (Apache-2.0)', value: 'scan / hunt / toolchain audit' },
            { label: 'Commercial Pro', value: 'Desktop / Enterprise Report' },
          ],
          primaryCta: '前往 Vettalon 官網',
          primaryHref: 'https://vettalon.dudustudio.monster/',
          secondaryCta: '檢視開源倉 (GitHub)',
          secondaryHref: 'https://github.com/zhixuli0406/vettalon',
        },
        duduclaw: {
          name: 'DuDuClaw',
          osTag: '含 DuDuClaw-OS 專機底座',
          subtitle: '原生 AI 人機共駕員工平台與核心隔離作業系統底座',
          desc: '部署於團隊自有設備的本地端 AI 員工平台，支援職務權限分級、審批確認與外部工具串接；另提供以 Yocto 打造的 DuDuClaw-OS（pre-GA 技術試用，具唯讀根目錄與 A/B 更新回退，已有 QEMU 開機驗證，真機尚未驗證）。',
          points: [
            '開源核心採 Apache-2.0 授權，審批紀錄與工具權限可查核',
            '台灣企業商業授權、導入顧問與技術支援由總經銷 Future Corp 承接',
          ],
          vendorCta: '產品與文件（原廠）',
          vendorHref: 'https://duduclaw.dudustudio.monster/',
          osCta: 'DuDuClaw-OS 說明',
          osHref: 'https://os.duduclaw.dudustudio.monster/',
          resellerCta: '企業導入諮詢（台灣總經銷 Future Corp）',
          resellerHref: 'https://www.futurecorp.tw/',
        },
      },
      trackB: {
        id: 'track-creative',
        tag: '板塊 B · 創意科技與互動娛樂',
        title: '專業音訊創作軟體與獨立遊戲研發',
        gigra: {
          name: 'Gigra',
          badge: '0.4 封閉私測中 · 2027-03 搶先體驗',
          subtitle: 'AI 與人類協作的 Mac 原生 DAW',
          desc: '專為 Apple silicon Mac 打造的輕量多軌錄音與編曲軟體（64 軌編曲實測約 315 MB）。採買斷制，工程檔預設留在本機，每一次與 AI 的協作修改皆可留版本與 A/B 對照。',
          subEngine: '生態技術預告：ToneLab 可拆分 AI 音色引擎（Tech Preview 開發中）',
          cta: '前往 Gigra 預熱頁',
          href: '/gigra/',
        },
        games: {
          name: '港暮工作室',
          badge: '《打狗城隍錄》開發中',
          subtitle: '寫實風格化 3D 動作冒險 · 高雄旗津老街 × 異界侵蝕',
          desc: '嘟嘟數位科技旗下原創獨立遊戲工作室（Harbor Dusk Games），現正投入《打狗城隍錄》3D 動作冒險專案，以寫實風格化詮釋台灣高雄旗津老街與異界侵蝕世界觀。本區保留研發進度入口，待實機切片完成後再行公開展示。',
          note: '現階段不放未經實機驗收之概念截圖。',
        },
      },
      trackC: {
        id: 'track-enterprise',
        tag: '板塊 C · 企業系統與 AI 工程研發諮詢',
        title: '高可靠性內部系統設計與 AI 工作流整合',
        desc: '面向台灣企業提供系統架構評估、既有作業流程現代化與可控 AI 工作流工程整合諮詢。我們著重資料權限邊界、可審計操作紀錄與長期維護性，協助企業團隊以可驗證的工程步調落地內部系統，而非一次性概念展示。',
        points: [
          '核心系統架構設計與既有內部工具現代化改造',
          '在地部署與混合雲環境下的 AI 工具鏈、權限審批與資料邊界整合',
          '所有委外或顧問專案均依個案書面合約明訂範圍與智財權歸屬',
        ],
        cta: '直接電話或信箱洽詢',
        href: '#contact',
      },
    },
    about: {
      eyebrow: 'ENGINEERING PRINCIPLES',
      heading: '研發原則與權責分工',
      lead: '軟體公司最長久的信用來自邊界清楚：知道資料去哪裡、知道哪些功能已驗證、知道誰負責研發與導入。',
      items: [
        {
          title: '離線優先與隱私可控',
          body: '核心工具優先在本機運算並將專案檔留在使用者裝置。需要連線至外部模型或雲端 GPU 時，明確揭露傳輸目的地與保留期限；全系列官網亦採無 Cookie Plausible 統計，不做跨站追蹤。',
        },
        {
          title: '開源與商業邊界透明',
          body: 'Vettalon 與 DuDuClaw 核心皆以 Apache-2.0 開源提供檢視，清楚區分開源功能與商業授權範圍。對尚未完成實機驗收、封閉私測中或規劃中的能力一律誠實標註。',
        },
        {
          title: '原廠研發與授權經銷清楚分工',
          body: '嘟嘟數位科技有限公司專注於產品研發、開源維護與原廠技術文件；DuDuClaw 台灣企業商業授權與導入由授權總經銷未來企業（Future Corp）承接，Vettalon 與 Gigra 則由本廠直接提供。',
        },
      ],
    },
    contact: {
      eyebrow: 'CONTACT',
      heading: '商務與技術聯絡',
      lead: '請依需求選擇原廠窗口或授權總經銷窗口，讓我們能更快回應您的問題。',
      vendor: {
        title: '原廠聯絡（產品技術／合作諮詢）',
        desc: '適用於 Vettalon 商業授權、Gigra 相關洽詢、開源技術交流、法務隱私聯繫與企業系統研發諮詢。',
        emailLabel: '電子郵件',
        phoneLabel: '商務電話',
        githubLabel: '開源程式碼',
        addressLabel: '登記地址',
      },
      reseller: {
        title: 'DuDuClaw 企業導入（台灣授權總經銷）',
        desc: 'DuDuClaw 的台灣企業商業授權、顧問導入、系統整合、教育訓練與在地支援，請直接聯繫官方授權總經銷未來企業股份有限公司（Future Corp）。',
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
      divisions: 'Divisions',
      about: 'Principles',
      contact: 'Contact',
      switchLabel: '繁中',
      switchHref: '/',
      switchLang: 'zh-TW',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
    },
    hero: {
      eyebrow: 'AI-NATIVE SOFTWARE & SYSTEMS STUDIO',
      h1: 'Independent software & AI systems engineered for reliability.',
      lead: 'Dudu Technology Ltd. builds offline-first security tooling, native AI staff systems, professional Mac audio software, and original interactive works from Kaohsiung, Taiwan.',
      ctaPrimary: 'Explore divisions',
      ctaSecondary: 'Contact & partnerships',
      panelLabel: 'Product tracks',
      panelItems: [
        { code: '01', name: 'AI Systems & Security', detail: 'Vettalon · DuDuClaw · DuDuClaw-OS', href: '#track-devsec', accent: 'teal' },
        { code: '02', name: 'Creative Audio & Interactive', detail: 'Gigra (DAW) · Harbor Dusk Games (In Development)', href: '#track-creative', accent: 'mint' },
      ],
    },
    divisions: {
      eyebrow: 'DIVISIONS & LABS',
      heading: 'Focused product tracks, built independently',
      lead: 'Each product line serves its own audience with a dedicated site, transparent licensing boundaries, and zero cross-domain clutter.',
      trackA: {
        id: 'track-devsec',
        tag: 'TRACK A · AI SYSTEMS & SECURITY',
        title: 'Developer Security & Native AI Systems',
        vettalon: {
          name: 'Vettalon',
          subtitle: '100% offline single-binary Rust audit for AI coding agent configs & source code',
          desc: 'Deterministic control-plane auditing for AI coding agent workspaces plus multi-model adversarial review to reduce false positives. Runs locally by default; deep mode sends code only to models you configure, or stays completely local with Ollama.',
          tiers: [
            { label: 'Open Source (Apache-2.0)', value: 'scan / hunt / toolchain audit' },
            { label: 'Commercial Pro', value: 'Desktop / Enterprise Report' },
          ],
          primaryCta: 'Visit Vettalon',
          primaryHref: 'https://vettalon.dudustudio.monster/',
          secondaryCta: 'Source on GitHub',
          secondaryHref: 'https://github.com/zhixuli0406/vettalon',
        },
        duduclaw: {
          name: 'DuDuClaw',
          osTag: 'Includes DuDuClaw-OS',
          subtitle: 'Local-first human-in-the-loop AI staff platform and hardened OS image',
          desc: 'Self-hosted AI staff platform with role boundaries, confirmation cards, and tool governance. Paired with DuDuClaw-OS, a pre-GA Yocto Linux image with read-only root and A/B rollback (QEMU boot-verified; bare-metal hardware pending verification).',
          points: [
            'Apache-2.0 open-source core with auditable approvals and tool boundaries',
            'Enterprise licensing and deployment in Taiwan handled by authorized distributor Future Corp',
          ],
          vendorCta: 'Product & Docs (Vendor)',
          vendorHref: 'https://duduclaw.dudustudio.monster/',
          osCta: 'DuDuClaw-OS Docs',
          osHref: 'https://os.duduclaw.dudustudio.monster/',
          resellerCta: 'Enterprise Deployment (Future Corp)',
          resellerHref: 'https://www.futurecorp.tw/',
        },
      },
      trackB: {
        id: 'track-creative',
        tag: 'TRACK B · CREATIVE AUDIO & INTERACTIVE',
        title: 'Professional Audio Tools & Original Games',
        gigra: {
          name: 'Gigra',
          badge: '0.4 Private Testing · Early Access March 2027',
          subtitle: 'Native Mac DAW with human-led AI collaboration',
          desc: 'A lightweight multitrack DAW built for Apple silicon Macs (~315 MB peak arranging 64 tracks). One-time purchase, projects stay on your Mac, and every edit—yours or AI-assisted—keeps full version history and A/B comparison.',
          subEngine: 'Ecosystem preview: ToneLab modular AI tone engine (Tech Preview in development)',
          cta: 'Explore Gigra preview',
          href: '/en/gigra/',
        },
        games: {
          name: 'Harbor Dusk Games (In Development)',
          subtitle: 'Original 3D Action-Adventure (Takao / Qijin Setting)',
          desc: 'A stylized-realistic 3D action-adventure rooted in Qijin Old Street, Kaohsiung, Taiwan, developed by Harbor Dusk Games (港暮工作室). Currently in active internal R&D without unverified media.',
          note: 'No unverified concept screenshots published at this stage.',
        },
      },
    },
    about: {
      eyebrow: 'ENGINEERING PRINCIPLES',
      heading: 'How we build and draw boundaries',
      lead: 'Long-term trust in software starts with clear boundaries: where data goes, what has been verified, and who supports what.',
      items: [
        {
          title: 'Offline-first & verifiable privacy',
          body: 'Core tools compute locally and keep project files on your own hardware. Whenever cloud models or remote GPUs are used, destinations and retention windows are disclosed plainly. Our sites use cookieless Plausible Analytics.',
        },
        {
          title: 'Transparent open-core boundaries',
          body: 'Both Vettalon and DuDuClaw ship Apache-2.0 open-source cores with explicit commercial boundaries. Private testing, pre-GA status, and unverified environments are labelled honestly.',
        },
        {
          title: 'Clear vendor & distributor roles',
          body: 'Dudu Technology Ltd. focuses on engineering, open-source maintenance, and vendor documentation. Future Corp handles DuDuClaw enterprise deployment in Taiwan; Vettalon and Gigra are offered directly by us.',
        },
      ],
    },
    contact: {
      eyebrow: 'CONTACT',
      heading: 'Direct contact & enterprise channels',
      lead: 'Reach the engineering vendor directly for technical or licensing inquiries, or contact Future Corp for DuDuClaw enterprise rollout in Taiwan.',
      vendor: {
        title: 'Direct Vendor Contact',
        desc: 'For Vettalon commercial licensing, Gigra inquiries, open-source collaboration, legal/privacy matters, or R&D partnerships.',
        emailLabel: 'Email',
        phoneLabel: 'Phone',
        githubLabel: 'GitHub',
        addressLabel: 'Registered Address',
      },
      reseller: {
        title: 'DuDuClaw Enterprise Deployment (Taiwan)',
        desc: 'Enterprise licensing, onboarding, training, and local support for DuDuClaw in Taiwan are provided by authorized master distributor Future Corp.',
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
