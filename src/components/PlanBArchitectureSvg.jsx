// Subtractive Plan B Three-Track architecture diagram (zero external assets, pure inline SVG + mobile semantic stack).
const TRACKS = {
  'zh-TW': {
    origin: '嘟嘟數位科技有限公司（原廠核心研發與開源維護）',
    ariaLabel:
      '方案 B 三大事業線分工架構圖：由嘟嘟數位科技有限公司原廠研發，分流為 AI 系統與資安工具（Vettalon、DuDuClaw 與 DuDuClaw-OS）、創意科技與互動娛樂（Gigra 與港暮工作室）、以及企業系統與 AI 工程諮詢。',
    branches: [
      {
        tone: 'teal',
        x: 160,
        track: 'AI 系統與資安工具',
        product: 'Vettalon · DuDuClaw',
        meta: '含 DuDuClaw-OS 專機底座',
        channel: 'Vettalon 原廠直營',
        channelMeta: 'DuDuClaw 由總經銷 Future Corp 導入',
      },
      {
        tone: 'mint',
        x: 480,
        track: '創意科技與互動娛樂',
        product: 'Gigra · 港暮工作室',
        meta: '音訊創作與 3D 民俗冒險獨立研發',
        channel: '獨立品牌脈絡運作',
        channelMeta: '頁尾低調背書母公司，不混入企業推銷',
      },
      {
        tone: 'amber',
        x: 800,
        track: '企業系統與 AI 工程諮詢',
        product: '高可靠性內部系統整合',
        meta: '架構評估、權限邊界與可控工作流',
        channel: '原廠工程團隊直洽',
        channelMeta: '依個案書面合約明訂範圍與智財權',
      },
    ],
  },
  en: {
    origin: 'Dudu Technology Ltd. (Core R&D & Open-Source Vendor)',
    ariaLabel:
      'Plan B three-track architecture showing Dudu Technology Ltd. separating AI Systems and Security Tools (Vettalon, DuDuClaw, and DuDuClaw-OS), Creative Tech and Interactive Entertainment (Gigra and Harbor Dusk Games), and Enterprise Systems and AI Engineering Consulting.',
    branches: [
      {
        tone: 'teal',
        x: 160,
        track: 'AI Systems & Security Tools',
        product: 'Vettalon · DuDuClaw',
        meta: 'Includes DuDuClaw-OS appliance',
        channel: 'Vettalon direct open-core & Pro',
        channelMeta: 'DuDuClaw TW rollout via Future Corp',
      },
      {
        tone: 'mint',
        x: 480,
        track: 'Creative Tech & Interactive',
        product: 'Gigra · Harbor Dusk Games',
        meta: 'Native Mac DAW & 3D folklore studio',
        channel: 'Independent brand tracks',
        channelMeta: 'Separate identity, footer endorsement',
      },
      {
        tone: 'amber',
        x: 800,
        track: 'Enterprise Systems & AI Advisory',
        product: 'High-reliability internal systems',
        meta: 'Architecture, boundaries & AI workflows',
        channel: 'Direct vendor engagement',
        channelMeta: 'Scoped per written contract (Taiwan)',
      },
    ],
  },
};

export default function PlanBArchitectureSvg({ lang = 'zh-TW' }) {
  const data = TRACKS[lang] || TRACKS['zh-TW'];

  return (
    <figure className="planb-diagram">
      {/* Desktop horizontal subtractive SVG diagram */}
      <svg
        viewBox="0 0 960 280"
        role="img"
        aria-label={data.ariaLabel}
        className="planb-svg"
      >
        <line x1="160" y1="48" x2="800" y2="48" className="planb-line" />
        <line x1="480" y1="30" x2="480" y2="48" className="planb-line" />

        <text x="480" y="20" textAnchor="middle" className="planb-origin">
          {data.origin}
        </text>

        {data.branches.map((branch) => (
          <g key={branch.track}>
            <line
              x1={branch.x}
              y1="48"
              x2={branch.x}
              y2="92"
              className={`planb-line planb-line--${branch.tone}`}
            />
            <circle
              cx={branch.x}
              cy="92"
              r="4"
              className={`planb-dot planb-dot--${branch.tone}`}
            />
            <text x={branch.x} y="118" textAnchor="middle" className="planb-track">
              {branch.track}
            </text>
            <text x={branch.x} y="144" textAnchor="middle" className="planb-product">
              {branch.product}
            </text>
            <text x={branch.x} y="168" textAnchor="middle" className="planb-meta">
              {branch.meta}
            </text>
            <line
              x1={branch.x}
              y1="186"
              x2={branch.x}
              y2="216"
              className="planb-line planb-line--soft"
            />
            <text x={branch.x} y="236" textAnchor="middle" className="planb-channel">
              {branch.channel}
            </text>
            <text x={branch.x} y="256" textAnchor="middle" className="planb-meta">
              {branch.channelMeta}
            </text>
          </g>
        ))}
      </svg>

      {/* Mobile semantic 3-track vertical stack (zero horizontal truncation at 390px) */}
      <div className="planb-mobile" aria-label={data.ariaLabel}>
        <p className="planb-mobile__origin">{data.origin}</p>
        <ol className="planb-mobile__list">
          {data.branches.map((branch) => (
            <li
              key={branch.track}
              className={`planb-mobile__item planb-mobile__item--${branch.tone}`}
            >
              <span className="planb-mobile__track">{branch.track}</span>
              <strong className="planb-mobile__product">{branch.product}</strong>
              <span className="planb-mobile__meta">{branch.meta}</span>
              <span className="planb-mobile__channel">
                {branch.channel} · {branch.channelMeta}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
