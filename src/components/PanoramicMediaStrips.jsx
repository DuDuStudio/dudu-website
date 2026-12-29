import { useContext } from 'react';
import { withWaitlistUtm, WaitlistUtmContext } from '../gigra/useWaitlistUtm.js';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import BrandMark from './BrandMark';
import { duduClawVersion } from '../data/companyContent';
import { HERO_CAPTURE } from '../gigra/demosData';

export default function PanoramicMediaStrips({ lang = 'zh-TW' }) {
  const utm = useContext(WaitlistUtmContext);
  const en = lang === 'en';
  const gigraHref = en ? '/en/gigra/' : '/gigra/';

  return (
    <section
      className="ed-band"
      id="panoramic-strips"
      data-chapter="true"
    >
      <div className="ed-band__head">
        <div className="ed-band__meta">
          <span className="ed-chapter-num">02 / PRODUCT EVIDENCE</span>
          <h2>
            {en
              ? 'Real Interfaces, Zero Decorative Mockups'
              : '真實產品工作區與技術邊界'}
          </h2>
        </div>
        <p className="ed-band__lead">
          {en
            ? 'Direct captures from our native Apple silicon workstation alongside verified offline CLI and local governance substrates.'
            : '以原生 Apple silicon 實機工作區截圖開場，對照離線 Rust 資安稽核與本地人機共駕平台的核心架構。'}
        </p>
      </div>

      <figure className="ed-band__strip" data-media-band="gigra">
        <div className="ed-band__media">
          <picture>
            <source srcSet={HERO_CAPTURE.webpSrc} type="image/webp" />
            <img
              className="ed-band__img"
              src={HERO_CAPTURE.pngSrc}
              width={HERO_CAPTURE.width}
              height={HERO_CAPTURE.height}
              alt={HERO_CAPTURE.alt[lang]}
              loading="eager"
            />
          </picture>
        </div>
      </figure>

      <div className="ed-band__caption">
        <div className="ed-band__caption-in">
          <div className="ed-band__caption-meta">
            <span className="ed-band__caption-code">GIGRA 07A CONSOLE · 0.4.0 (BUILD 690)</span>
            <span>{HERO_CAPTURE.caption[lang]}</span>
          </div>
          <a className="inline-link" href={withWaitlistUtm(gigraHref, utm)}>
            {en ? 'Open Dark 07A Console Preview' : '進入暗色 07A Console 預熱頁'}
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="container">
        <div className="ed-diptych">
          <article className="ed-diptych__col">
            <div className="ed-diptych__top">
              <div className="ed-diptych__id">
                <BrandMark name="vettalon" size={28} loading="lazy" />
                <span className="ed-chapter-num">01 · AI SECURITY</span>
              </div>
              <span className="ed-diptych__ver">v0.17.0 · Apache-2.0</span>
            </div>
            <h3>Vettalon</h3>
            <p>
              {en
                ? '100% offline-default Rust single-binary auditor inspecting AI coding agent control planes, MCP launchers, and dependency supply chains across 40 rules.'
                : '預設 100% 離線的 Rust 單檔稽核工具，涵蓋 40 條規則，直接檢查 AI Coding Agent 設定、MCP 啟動器與依賴供應鏈。'}
            </p>
            <div className="ed-diptych__proof">
              $ vettalon toolchain audit . &amp;&amp; vettalon deps-check .
            </div>
            <div className="ed-diptych__links">
              <a
                className="inline-link"
                href="https://vettalon.dudustudio.monster/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {en ? 'Vettalon Site' : '前往 Vettalon 官網'}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a
                className="inline-link"
                href="https://github.com/zhixuli0406/vettalon"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="ed-diptych__col">
            <div className="ed-diptych__top">
              <div className="ed-diptych__id">
                <BrandMark name="duduclaw" size={28} loading="lazy" />
                <span className="ed-chapter-num">02 · LOCAL GOVERNANCE</span>
              </div>
              <span className="ed-diptych__ver">{duduClawVersion} + OS v0.6.0 pre-GA</span>
            </div>
            <h3>DuDuClaw &amp; DuDuClaw-OS</h3>
            <p>
              {en
                ? 'Human-in-the-loop AI staff platform running on your own hardware with three-tier Action-Gate approvals, paired with Yocto-isolated DuDuClaw-OS.'
                : '部署於自有設備的人機共駕 AI 員工平台，透過三段權限閘門控管執行邊界，搭配 Yocto 隔離專機系統 DuDuClaw-OS。'}
            </p>
            <div className="ed-diptych__proof">
              ALLOW (draft) → ASK (once) → BLOCK (redacted audit)
            </div>
            <div className="ed-diptych__links">
              <a
                className="inline-link"
                href="https://duduclaw.dudustudio.monster/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {en ? 'Product & Docs' : '原廠產品與文件'}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a
                className="inline-link"
                href="https://www.futurecorp.tw/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {en ? 'Future Corp (TW)' : 'Future Corp 總經銷'}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
