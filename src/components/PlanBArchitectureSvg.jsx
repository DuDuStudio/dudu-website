import { trackWaitlistCta } from '../gigra/waitlistAnalytics.js';
import { useContext } from 'react';
import { isWaitlistHref, withWaitlistUtm, WaitlistUtmContext } from '../gigra/useWaitlistUtm.js';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { duduClawVersion } from '../data/companyContent';

const RESEARCH_NODES = {
  'zh-TW': {
    origin: '嘟嘟數位科技有限公司（Dudu Technology Ltd. · 原廠核心研發）',
    ariaLabel:
      '可點擊互動之研發架構與技術圖譜：包含 Vettalon、DuDuClaw 與 DuDuClaw-OS、Gigra、港暮工作室與企業 AI 工程諮詢五條路線。',
    prompt: '點擊任一研究線節點展開技術基座與公開規格',
    nodes: [
      {
        id: 'vettalon',
        x: 112,
        tone: 'vettalon',
        track: 'AI 資安工具',
        name: 'Vettalon',
        short: 'Rust 離線稽核',
        version: 'v0.17.0',
        license: 'Apache-2.0 核心 / Commercial Pro',
        substrate: 'Rust 單一二進位檔 · 確定性控制面與依賴供應鏈規則引擎',
        channel: '原廠直營（Open Source + Desktop / Enterprise Report）',
        boundary: '預設 100% 離線執行；選配 --online 或 deep 雲端覆核依使用者指定端點執行。',
        links: [
          { label: '前往 Vettalon 官網', href: 'https://vettalon.dudustudio.monster/', external: true },
          { label: 'GitHub 開源倉', href: 'https://github.com/zhixuli0406/vettalon', external: true },
        ],
      },
      {
        id: 'duduclaw',
        x: 300,
        tone: 'duduclaw',
        track: '企業 AI 治理',
        name: 'DuDuClaw & OS',
        short: '人機共駕與隔離專機',
        version: `${duduClawVersion} / OS pre-GA`,
        license: 'Apache-2.0 核心 · 台灣商業導入授權經銷',
        substrate: '本地端三段權限閘門（Allow / Ask / Block）＋ Yocto 唯讀根目錄 A/B 專機映像',
        channel: '原廠研發文件 · 台灣企業導入由總經銷 Future Corp 承接',
        boundary: 'DuDuClaw-OS 已有 QEMU 開機驗證，實體主機驗證待覆核；Gmail 僅建草稿、Odoo 19 財會唯讀。',
        links: [
          { label: 'DuDuClaw 官網', href: 'https://duduclaw.dudustudio.monster/', external: true },
          { label: 'DuDuClaw-OS', href: 'https://os.duduclaw.dudustudio.monster/', external: true },
          { label: 'Future Corp 台灣導入', href: 'https://www.futurecorp.tw/', external: true },
        ],
      },
      {
        id: 'gigra',
        x: 488,
        tone: 'gigra',
        track: '專業音訊',
        name: 'Gigra & ToneLab',
        short: 'Apple silicon 原生 DAW',
        version: '0.4.0 私測',
        license: '買斷制授權（1.x 更新免費 · 3 台 Mac）',
        substrate: 'macOS 15+ 原生多軌引擎 · 靜音候選軌隔離 AI 輸出 · 本機 gigra-mcp',
        channel: '獨立音訊品牌線 · 頁尾低調背書母公司',
        boundary: '0.4.0 封閉私測中（build 690），尚未公開收費；預告 2027-03 搶先體驗（NT$2,490），ToneLab 屬 Tech Preview。',
        links: [
          { label: '前往 Gigra 預熱頁', href: '/gigra/', external: false },
          { label: '加入候補名單', href: '/gigra/waitlist/', external: false },
        ],
      },
      {
        id: 'games',
        x: 676,
        tone: 'games',
        track: '互動娛樂',
        name: '港暮工作室',
        short: '《打狗城隍錄》3D',
        version: '開發中',
        license: '獨立廠牌原創作品（Harbor Dusk Games）',
        substrate: '高雄旗津真實海岸地形與台灣老街 3D 場景 · 雙路線多結局敘事系統',
        channel: '獨立遊戲廠牌脈絡運作',
        boundary: '內部研發與測試階段，尚未開放公開試玩或商店頁面。',
        links: [],
      },
      {
        id: 'enterprise',
        x: 864,
        tone: 'corp',
        track: '企業工程',
        name: '企業 AI 系統諮詢',
        short: '台灣個案研發合作',
        version: '個案合約制',
        license: '依個案書面合約約定智財權與交付範圍',
        substrate: '高可靠性內部系統重構、混合雲權限邊界與可稽核 AI 工作流整合',
        channel: '原廠工程團隊直洽（台灣市場）',
        boundary: '僅依個案書面合約承作，清楚區分原廠諮詢與 DuDuClaw 總經銷導入。',
        links: [
          { label: '前往企業研發頁', href: '/enterprise/', external: false },
        ],
      },
    ],
  },
  en: {
    origin: 'Dudu Technology Ltd. (Core R&D & Open-Source Vendor)',
    ariaLabel:
      'Interactive R&D architecture graph covering Vettalon, DuDuClaw and DuDuClaw-OS, Gigra and ToneLab, and Harbor Dusk Games.',
    prompt: 'Click any track node to inspect its technical substrate and public boundaries',
    nodes: [
      {
        id: 'vettalon',
        x: 150,
        tone: 'vettalon',
        track: 'AI Security',
        name: 'Vettalon',
        short: 'Offline Rust Auditor',
        version: 'v0.17.0',
        license: 'Apache-2.0 Open Core / Commercial Pro',
        substrate: 'Single-binary Rust deterministic control-plane and dependency supply-chain rules',
        channel: 'Direct vendor offering (Open Source CLI + Desktop / Enterprise Report)',
        boundary: '100% offline by default; optional --online or deep model review runs only against user-selected endpoints.',
        links: [
          { label: 'Visit Vettalon', href: 'https://vettalon.dudustudio.monster/', external: true },
          { label: 'Source on GitHub', href: 'https://github.com/zhixuli0406/vettalon', external: true },
        ],
      },
      {
        id: 'duduclaw',
        x: 370,
        tone: 'duduclaw',
        track: 'AI Governance',
        name: 'DuDuClaw & OS',
        short: 'Human-in-the-Loop AI',
        version: `${duduClawVersion} / OS pre-GA`,
        license: 'Apache-2.0 Core · Taiwan Authorized Distributor',
        substrate: 'Local three-stage action gate (Allow / Ask / Block) + Yocto read-only A/B appliance image',
        channel: 'Vendor R&D & docs · Taiwan enterprise rollout handled by Future Corp',
        boundary: 'DuDuClaw-OS is QEMU boot-verified with bare-metal hardware pending; Gmail drafts-only and Odoo 19 read-only.',
        links: [
          { label: 'DuDuClaw Site', href: 'https://duduclaw.dudustudio.monster/', external: true },
          { label: 'DuDuClaw-OS', href: 'https://os.duduclaw.dudustudio.monster/', external: true },
          { label: 'Future Corp (Taiwan)', href: 'https://www.futurecorp.tw/', external: true },
        ],
      },
      {
        id: 'gigra',
        x: 590,
        tone: 'gigra',
        track: 'Mac Audio',
        name: 'Gigra & ToneLab',
        short: 'Apple silicon DAW',
        version: '0.4.0 Private Test',
        license: 'One-time purchase (free 1.x updates · 3 Macs)',
        substrate: 'Native macOS 15+ multitrack engine · muted candidate track isolation · local gigra-mcp',
        channel: 'Independent audio brand with subtle parent endorsement in footer',
        boundary: '0.4.0 private testing (build 690, not on public sale yet). Early access previewed for March 2027; ToneLab is Tech Preview.',
        links: [
          { label: 'Explore Gigra Preview', href: '/en/gigra/', external: false },
          { label: 'Join Waitlist', href: '/en/gigra/waitlist/', external: false },
        ],
      },
      {
        id: 'games',
        x: 810,
        tone: 'games',
        track: 'Interactive',
        name: 'Harbor Dusk Games',
        short: '3D Folklore Studio',
        version: 'In Development',
        license: 'Independent studio IP under Dudu Technology Ltd.',
        substrate: 'Real Cijin, Kaohsiung coastal terrain & old streets · dual-route branching narrative',
        channel: 'Independent game label track',
        boundary: 'Active internal development without a public demo or store page yet.',
        links: [],
      },
    ],
  },
};

export default function PlanBArchitectureSvg({ lang = 'zh-TW' }) {
  const utm = useContext(WaitlistUtmContext);
  const data = RESEARCH_NODES[lang] || RESEARCH_NODES['zh-TW'];
  const [selectedId, setSelectedId] = useState(data.nodes[0].id);

  // Respect optional ?node=<id> parameter when arriving from legacy track anchors.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const requested = new URLSearchParams(window.location.search).get('node');
    if (requested && data.nodes.some((node) => node.id === requested)) {
      setSelectedId(requested);
    }
  }, [data.nodes]);

  const selectedNode = data.nodes.find((node) => node.id === selectedId) || data.nodes[0];
  const en = lang === 'en';
  const minX = data.nodes[0].x;
  const maxX = data.nodes[data.nodes.length - 1].x;
  const centerX = 488;

  const handleNodeKey = (event, nodeId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelectedId(nodeId);
    }
  };

  return (
    <div className="arch-shell" data-testid="interactive-planb-arch">
      <div className="arch-toolbar">
        <span className="arch-toolbar__hint mono">
          <span className="v3-live-dot" aria-hidden="true" />
          {data.prompt}
        </span>
        <span className="arch-toolbar__active mono">
          ACTIVE: {selectedNode.name}
        </span>
      </div>

      {/* Desktop interactive SVG diagram */}
      <figure className="planb-diagram v3-crosshair-box">
        <svg
          viewBox="0 0 976 264"
          role="group"
          aria-label={data.ariaLabel}
          className="planb-svg"
        >
          {/* Origin bus */}
          <rect
            x="238"
            y="10"
            width="500"
            height="34"
            rx="2"
            className="planb-origin-box"
          />
          <text x={centerX} y="32" textAnchor="middle" className="planb-origin">
            {data.origin}
          </text>

          {/* Static backbone lines */}
          <line x1={centerX} y1="44" x2={centerX} y2="74" className="planb-line" />
          <line x1={minX} y1="74" x2={maxX} y2="74" className="planb-line" />

          {/* Active animated signal pulse path from origin to selected node */}
          <path
            d={`M ${centerX} 44 L ${centerX} 74 L ${selectedNode.x} 74 L ${selectedNode.x} 118`}
            className={`planb-pulse planb-pulse--${selectedNode.tone} v3-signal-path`}
          />

          {/* Interactive nodes */}
          {data.nodes.map((node) => {
            const active = node.id === selectedNode.id;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                data-research-node={node.id}
                className={`planb-node planb-node--${node.tone}${active ? ' is-selected' : ''}`}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(event) => handleNodeKey(event, node.id)}
              >
                <line
                  x1={node.x}
                  y1="74"
                  x2={node.x}
                  y2="118"
                  className={`planb-line${active ? ` planb-line--active-${node.tone}` : ''}`}
                />
                <circle
                  cx={node.x}
                  cy="118"
                  r={active ? 6 : 4}
                  className={`planb-dot planb-dot--${node.tone}`}
                />
                <rect
                  x={node.x - 84}
                  y="130"
                  width="168"
                  height="112"
                  rx="2"
                  className="planb-node-box"
                />
                <text x={node.x} y="156" textAnchor="middle" className="planb-track">
                  {node.track}
                </text>
                <text x={node.x} y="184" textAnchor="middle" className="planb-product">
                  {node.name}
                </text>
                <text x={node.x} y="206" textAnchor="middle" className="planb-meta">
                  {node.short}
                </text>
                <text x={node.x} y="228" textAnchor="middle" className="planb-ver">
                  {node.version}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Mobile interactive vertical stack (zero horizontal truncation at 390px) */}
        <div className="planb-mobile" role="group" aria-label={data.ariaLabel}>
          <p className="planb-mobile__origin">{data.origin}</p>
          <div className="planb-mobile__list">
            {data.nodes.map((node) => {
              const active = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={active}
                  data-research-node-mobile={node.id}
                  className={`planb-mobile__btn planb-mobile__btn--${node.tone}${active ? ' is-selected' : ''}`}
                  onClick={() => setSelectedId(node.id)}
                >
                  <span className="planb-mobile__head">
                    <span className="planb-mobile__track">{node.track}</span>
                    <span className="planb-mobile__ver mono">{node.version}</span>
                  </span>
                  <strong className="planb-mobile__product">{node.name}</strong>
                  <span className="planb-mobile__meta">{node.short}</span>
                </button>
              );
            })}
          </div>
        </div>
      </figure>

      {/* Live Technical Substrate & Public Spec Drawer */}
      <article
        className={`arch-spec v3-panel arch-spec--${selectedNode.tone}`}
        data-testid="research-spec-panel"
        data-selected-node={selectedNode.id}
        aria-live="polite"
      >
        <div className="arch-spec__head">
          <div>
            <span className="arch-spec__track mono">
              {selectedNode.track} · {selectedNode.version}
            </span>
            <h3>{selectedNode.name}</h3>
          </div>
          {selectedNode.links.length > 0 && (
            <div className="arch-spec__links">
              {selectedNode.links.map((link, idx) => (
                <a
                  key={link.href}
                  href={withWaitlistUtm(link.href, utm)}
                  onClick={isWaitlistHref(link.href) ? () => trackWaitlistCta(lang, 'architecture') : undefined}
                  className={idx === 0 ? 'btn btn--primary' : 'inline-link'}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                >
                  {link.label}
                  {link.external ? (
                    <ArrowUpRight size={14} aria-hidden="true" />
                  ) : (
                    <ArrowRight size={14} aria-hidden="true" />
                  )}
                </a>
              ))}
            </div>
          )}
        </div>

        <dl className="arch-spec__grid">
          <div>
            <dt className="mono">{en ? 'SUBSTRATE' : '技術基座'}</dt>
            <dd>{selectedNode.substrate}</dd>
          </div>
          <div>
            <dt className="mono">{en ? 'LICENSE' : '授權邊界'}</dt>
            <dd>{selectedNode.license}</dd>
          </div>
          <div>
            <dt className="mono">{en ? 'CHANNEL' : '營運與導入分工'}</dt>
            <dd>{selectedNode.channel}</dd>
          </div>
          <div>
            <dt className="mono">{en ? 'VERIFICATION BOUNDARY' : '誠實驗證現況'}</dt>
            <dd>{selectedNode.boundary}</dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
