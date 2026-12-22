import { useEffect, useRef, useState } from 'react';
import {
  Menu,
  X,
  ArrowRight,
  Check,
  Music2,
  SlidersHorizontal,
  AudioLines,
  ShieldCheck,
  Cpu,
} from 'lucide-react';
import content from './content.json';
import { gigraLegal } from './legalContent';
import ecosystem from '../data/ecosystem.json';
import preview from './app-preview.html?raw';
import { faqFor, icons as appIcons, labels, pages, pathFor } from './data';
import './gigra.css';

const WAVE_BARS_BEFORE = [24, 38, 30, 48, 34, 52, 28, 44, 32, 40, 26, 46, 36, 30, 42, 24, 38, 30];
const WAVE_BARS_AFTER = [36, 62, 54, 78, 66, 84, 58, 72, 64, 76, 52, 82, 68, 56, 74, 48, 62, 50];

function Shot({ crop = 'full', lang }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const crops = {
    full: [0, 0, 1440, 900],
    timeline: [220, 70, 910, 700],
    ai: [410, 395, 400, 240],
    thread: [1136, 52, 304, 600],
    version: [0, 812, 1136, 64],
  };
  const [x, y, w, h] = crops[crop];

  useEffect(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className={`gx-shot gx-shot-${crop}`}>
      <div
        ref={ref}
        role="img"
        aria-label={
          lang === 'en'
            ? 'Gigra multi-track workspace preview: tracks, timeline, version lane and muted candidate track'
            : 'Gigra 多軌工作區預覽：音軌、時間軸、版本軌與靜音候選軌'
        }
        style={{ aspectRatio: `${w}/${h}` }}
      >
        <div
          className="gx-shot-canvas"
          aria-hidden="true"
          style={{
            transform: `scale(${(width || w) / w})`,
            left: (-x * (width || w)) / w,
            top: (-y * (width || w)) / w,
          }}
          dangerouslySetInnerHTML={{ __html: preview }}
        />
      </div>
      <figcaption>
        {lang === 'en'
          ? 'Gigra 07A workspace layout preview (Chinese UI)'
          : 'Gigra 07A 多軌工作區介面預覽'}
      </figcaption>
    </figure>
  );
}

function StatusGrid({ lang }) {
  const en = lang === 'en';
  const cards = content[lang].statusCards;
  return (
    <section className="gx-section" id="status">
      <div className="gx-container">
        <h2>{en ? 'Current progress' : '目前進度'}</h2>
        <p className="gx-lead">
          {en
            ? 'Gigra is in 0.4 private testing and not on public sale yet. Here is the exact line between what works today and what is planned.'
            : 'Gigra 目前處於 0.4 封閉私測階段，尚未公開販售。以下清楚區分已就緒功能、私測能力與發售里程碑。'}
        </p>
        <div className="gx-grid gx-four">
          {cards.map((card) => (
            <article className={`gx-status-card gx-status-card--${card.tone}`} key={card.stage}>
              <h3>{card.stage}</h3>
              <ul>
                {card.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function DemoCard({ demo, en }) {
  const [mode, setMode] = useState('after');
  const bars = mode === 'after' ? WAVE_BARS_AFTER : WAVE_BARS_BEFORE;

  return (
    <article className="gx-panel gx-demo-card">
      <div className="gx-demo-head">
        <span>{demo.num}</span>
        <span>{demo.engine}</span>
      </div>
      <h3>{demo.title}</h3>
      <div className="gx-demo-toggle" role="group" aria-label={en ? 'A/B mode toggle' : 'A/B 模式切換'}>
        <button
          type="button"
          className={mode === 'before' ? 'is-active' : ''}
          aria-pressed={mode === 'before'}
          onClick={() => setMode('before')}
        >
          Before
        </button>
        <button
          type="button"
          className={mode === 'after' ? 'is-active is-ai' : ''}
          aria-pressed={mode === 'after'}
          onClick={() => setMode('after')}
        >
          After (AI)
        </button>
      </div>
      <div className={`gx-wave${mode === 'after' ? ' is-after' : ''}`} aria-hidden="true">
        {bars.map((height, idx) => (
          <span key={idx} style={{ height: `${height}%` }} />
        ))}
      </div>
      <p className="gx-demo-meta">
        <strong>{mode === 'after' ? demo.afterLabel : demo.beforeLabel}</strong>
        {' — '}
        {mode === 'after' ? demo.afterNote : demo.beforeNote}
      </p>
      <p className="gx-demo-status">{demo.status}</p>
    </article>
  );
}

function DemosSection({ lang }) {
  const en = lang === 'en';
  const demos = content[lang].demos;
  return (
    <section className="gx-section gx-muted-bg" id="demos">
      <div className="gx-container">
        <span className="gx-badge gx-badge--mint">
          {en ? 'Raw engine output · No external commercial mastering' : '真實引擎輸出 · 無額外商業母帶後製'}
        </span>
        <h2 style={{ marginTop: 14 }}>{en ? 'A/B audio demo slots (0.4 private testing)' : '3 組 A/B 實錄試聽卡位'}</h2>
        <p className="gx-lead">
          {en
            ? 'Every cloud AI render drops onto a muted candidate track for side-by-side auditioning. Real 0.4 private test recordings are being prepared; we do not publish synthetic placeholder audio.'
            : '所有雲端 AI 結果都會以靜音候選軌進入時間軸供你 A/B 對照試聽。以下保留 3 組真實引擎實錄卡位，不放置假音檔，待 0.4 私測實錄驗收完成後直接掛載。'}
        </p>
        <div className="gx-grid gx-three">
          {demos.map((demo) => (
            <DemoCard key={demo.id} demo={demo} en={en} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Light({ lang }) {
  const en = lang === 'en';
  return (
    <section className="gx-section gx-light" id="light">
      <div className="gx-container">
        <h2>{en ? '64 tracks. About 315 MB while arranging.' : '64 軌編曲實測，記憶體峰值約 315 MB'}</h2>
        <p className="gx-lead">
          {en
            ? 'Tracks play pre-rendered audio by default. Only the track you are actively editing loads its live plug-ins.'
            : '每一軌平常播放已算好的音訊，只有你正在編輯的那一軌載入即時外掛。'}
        </p>
        <div className="gx-grid gx-two">
          <div className="gx-panel">
            <h3>{en ? 'Measured peak memory' : '記憶體峰值實測'}</h3>
            <p className="gx-number">
              315 <small>MB</small>
            </p>
            <div className="gx-memory" aria-hidden="true">
              <span />
            </div>
            <div className="gx-ticks" aria-hidden="true">
              <span>0</span>
              <span>4 GB</span>
              <span>8 GB</span>
              <span>12 GB</span>
              <span>16 GB</span>
            </div>
            <p className="gx-fine">
              {en
                ? '64 tracks × 200 regions each while arranging. The same run peaked at ~373 MB overall with a 200-track mixer open. Measured 2026-12-05 (Release build, 1440×900 window, Apple silicon Mac mini).'
                : '64 軌 × 每軌 200 區段編曲階段實測約 315 MB；同一次測試開至 200 軌混音台整段最高約 373 MB。2026-12-05 實測（Release 版、1440×900 視窗、Apple silicon Mac mini）。'}
            </p>
          </div>
          <div className="gx-panel">
            <h3>{en ? 'Frame budget' : '畫面更新預算'}</h3>
            <p className="gx-number">
              16 <small>ms</small>
            </p>
            <div className="gx-frames" aria-hidden="true">
              {[45, 58, 49, 63, 51, 67, 53, 42, 59, 52, 65, 47, 58, 50, 61, 46, 55, 48, 63, 51].map(
                (height, i) => (
                  <i key={i} style={{ height: `${height}%` }} />
                ),
              )}
            </div>
            <p className="gx-fine">
              {en
                ? 'Timeline, 200-track mixer and piano roll targeted within a 16 ms frame budget. Bars are illustrative rather than per-frame telemetry.'
                : '時間軸、200 軌混音台與鋼琴捲簾以每幀 16 ms 預算設計；上圖為示意，非逐幀數據。'}
            </p>
          </div>
        </div>
        <div className="gx-split gx-explain">
          <div>
            <h3>{en ? 'Why it stays light' : '為什麼能保持輕量'}</h3>
            <p>
              {en
                ? 'Keep auditioning the entire arrangement while editing a single track.'
                : '一邊修改單一音軌，一邊流暢聆聽完整編曲。'}
            </p>
          </div>
          <div className="gx-track-stack">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={i === 2 ? 'is-editing' : ''}>
                <AudioLines size={18} aria-hidden="true" />
                {i === 2
                  ? en
                    ? 'Editing this track · live plug-ins loaded'
                    : '正在編輯此軌 · 載入即時外掛'
                  : en
                    ? 'Playing pre-rendered audio'
                    : '播放預先算好的音訊'}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PrivacyBoundary({ lang }) {
  const en = lang === 'en';
  return (
    <section className="gx-section" id="privacy-boundary">
      <div className="gx-container">
        <div className="gx-panel gx-boundary-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={22} color="#6FD0C1" aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: 24 }}>
              {en ? 'Cloud AI & Privacy Boundary' : '雲端處理誠實邊界（RunPod US-IL-1）'}
            </h2>
          </div>
          <ul className="gx-boundary-list">
            <li>
              {en
                ? 'Local-first projects: your DAW projects and recordings stay on your Mac by default. We never train AI models on your audio, vocals or lyrics.'
                : '工程檔預設留在本機 Mac：不拿你的錄音、人聲或歌詞訓練 AI 模型，目前 0.4 測試版亦未內建使用統計。'}
            </li>
            <li>
              {en ? (
                <>
                  RunPod US-IL-1 processing &amp; cleanup: job inputs and reference vocals are staged in Taiwan (Google Cloud asia-east1), processed on RunPod GPU hosts in Illinois, USA (US-IL-1), and deleted upon job completion. Taiwan staging includes automatic retry with a ~1-day cleanup rule, and generated outputs are cleaned up after ~7 days. See the{' '}
                  <a className="gx-more" href={pathFor(lang, 'privacy')} style={{ display: 'inline' }}>
                    Gigra Privacy Policy
                  </a>
                  .
                </>
              ) : (
                <>
                  美國伊利諾州 RunPod（US-IL-1）處理與清理：使用雲端 AI（SoulX / ACE）時，輸入與參考音檔先暫存於 Google Cloud 台灣區，傳送至美國伊利諾州 RunPod（US-IL-1）GPU 主機處理，並於工作結束後刪除工作暫存；台灣區暫存設有失敗自動重試與約 1 天清理規則，產生結果約 7 天後自動刪除。詳見{' '}
                  <a className="gx-more" href={pathFor(lang, 'privacy')} style={{ display: 'inline' }}>
                    Gigra 隱私權政策
                  </a>
                  。
                </>
              )}
            </li>
          </ul>
          <p className="gx-warn-pill">
            {en
              ? 'Stem separation reminder: private-testing feature only — will be removed before 1.0 unless a clean commercial license source is secured.'
              : '分軌功能提醒：私測保留功能，若 1.0 前未取得乾淨商業授權來源將移除。'}
          </p>
        </div>

        <div className="gx-panel gx-tonelab" id="tonelab" style={{ marginTop: 20 }}>
          <div>
            <span className="gx-badge gx-badge--mint">
              <Cpu size={13} aria-hidden="true" />
              {en ? 'Tech Preview · In Development' : 'Tech Preview · 開發中'}
            </span>
            <h3>{en ? 'ToneLab — Modular AI Tone Engine' : 'ToneLab — 可拆分 AI 音色引擎'}</h3>
            <p style={{ marginBottom: 0 }}>
              {en
                ? 'An audio ecosystem engine under internal R&D that recognizes gear types from text descriptions, reference audio, or gear photos and opens the corresponding signal blocks. Not commercially released yet.'
                : '研發中的音訊生態音色引擎，支援透過文字描述、音訊片段與器材照片辨識器材種類並開啟對應音色單元。目前僅為技術預覽階段，尚未商轉。'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Requirements({ lang }) {
  const en = lang === 'en';
  const rows = [
    [en ? 'Platform' : '支援平台', en ? 'Apple silicon Mac, macOS 15 or later only (Intel Macs not supported)' : '僅支援 Apple silicon Mac、macOS 15 以上（不支援 Intel Mac）'],
    [en ? 'Measured footprint' : '實測記憶體參考', en ? '~315 MB arranging 64 tracks; ~373 MB with 200-track mixer (2026-12-05)' : '64 軌編曲約 315 MB、200 軌混音台約 373 MB（2026-12-05 實測）'],
    [en ? 'License & offline' : '授權與離線寬限', en ? '30-day trial (7-day offline), up to 3 Macs, 90-day offline grace' : '30 天試用（離線 7 天）、3 台 Mac、90 天離線寬限'],
    [en ? 'Internet' : '網路需求', en ? 'Not required for local DAW work; required only for your AI API key or cloud AI' : '本機錄音編曲完全離線；僅使用自有 AI 金鑰或雲端 AI 時需連線'],
  ];

  return (
    <section className="gx-section" id="requirements">
      <div className="gx-container">
        <h2>{en ? 'System requirements' : '系統需求'}</h2>
        <dl className="gx-specs">
          {rows.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="gx-fine">
          {en
            ? 'Windows and Linux versions are planned with no release date set.'
            : 'Windows 與 Linux 版本在遠期規劃中，尚未排定時程。'}
        </p>
      </div>
    </section>
  );
}

function Steps({ lang, full = false }) {
  const en = lang === 'en';
  const steps = content[lang].flow;
  if (!full) {
    return (
      <ol className="gx-step-links">
        {steps.map(([title], i) => (
          <li key={title}>
            <a href={`${pathFor(lang, 'features/ai')}#step-${i + 1}`}>
              <span className={i === 2 ? 'gx-ai' : ''}>{i === 2 ? 'AI' : en ? 'You' : '你'}</span>
              {title}
            </a>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <>
      {steps.map(([title, text], i) => (
        <section key={title} className="gx-section" id={`step-${i + 1}`}>
          <div className="gx-container gx-split">
            <div>
              <span className={`gx-step-no ${i === 2 ? 'gx-ai-text' : ''}`}>
                {String(i + 1).padStart(2, '0')} · {i === 2 ? 'AI' : en ? 'You' : '你'}
              </span>
              <h2>{title}</h2>
              <p className="gx-lead">{text}</p>
              {i === 4 && <p>{content[lang].intro[1]}</p>}
            </div>
            <Shot lang={lang} crop={['timeline', 'ai', 'thread', 'ai', 'version'][i]} />
          </div>
        </section>
      ))}
    </>
  );
}

function Cta({ lang }) {
  const en = lang === 'en';
  return (
    <section className="gx-section gx-cta">
      <div className="gx-container gx-split">
        <div>
          <h2>{en ? 'Built for musicians who keep final say.' : '讓 AI 協助起稿，由你掌握最終版本。'}</h2>
          <p>
            {en
              ? 'Paid early access opens March 2027 at NT$2,490 founder price (regular US$99.99 / NT$3,490 one-time, free 1.x updates).'
              : '付費搶先體驗預計 2027 年 3 月開放，創始價 NT$2,490（正式買斷 NT$3,490 / US$99.99，1.x 更新免費）。'}
          </p>
        </div>
        <a className="gx-button" href={pathFor(lang, 'waitlist')}>
          {en ? 'Join waitlist' : '加入候補名單'}
          <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function Home({ lang }) {
  const en = lang === 'en';
  const stats = en
    ? [
        ['Measured 2026-12-05 · 64 tracks (200-track mixer ~373 MB)', '≈ 315 MB'],
        ['March 2027 founder price (regular NT$3,490 / US$99.99)', 'NT$2,490'],
        ['90-day offline grace · up to 3 Macs per license', '30-day trial'],
      ]
    : [
        ['2026-12-05 64 軌實測（200 軌混音約 373 MB）', '≈ 315 MB'],
        ['2027-03 創始價（正式 NT$3,490 / US$99.99）', 'NT$2,490'],
        ['離線寬限 90 天 · 3 台 Mac 啟用', '30 天試用'],
      ];

  return (
    <>
      <section className="gx-hero">
        <div className="gx-container">
          <div className="gx-hero-grid">
            <div>
              <span className="gx-badge">
                {en
                  ? 'Early access March 2027 · macOS 15+ Apple silicon'
                  : '2027 年 3 月搶先體驗 · macOS 15+ Apple silicon'}
              </span>
              <h1>
                {en ? (
                  <>
                    Native Mac DAW with <em>human-led AI</em>.
                  </>
                ) : (
                  <>
                    <em>AI</em> 與人類協作的 Mac 原生 DAW
                  </>
                )}
              </h1>
              <p className="gx-lead">
                {en
                  ? 'One-time purchase, projects stay on your Mac, and AI never replaces the artist. Listen, drop a marker, audition muted candidate tracks, and keep every version.'
                  : '買斷制、檔案留在本機、不取代創作者。在輕量 Mac 原生工作區裡錄音編曲，讓 AI 以靜音候選軌提出建議，每一步都由你決定。'}
              </p>
              <div className="gx-actions">
                <a className="gx-button" href={pathFor(lang, 'waitlist')}>
                  {en ? 'Join waitlist' : '加入候補名單'}
                  <ArrowRight size={17} aria-hidden="true" />
                </a>
                <a className="gx-button gx-secondary" href={pathFor(lang, 'pricing')}>
                  {en ? 'Pricing & license' : '價格與授權'}
                </a>
              </div>
            </div>
            <dl className="gx-hero-stats">
              {stats.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Shot lang={lang} />
        </div>
      </section>

      <StatusGrid lang={lang} />
      <DemosSection lang={lang} />
      <Light lang={lang} />
      <PrivacyBoundary lang={lang} />

      <section className="gx-section gx-muted-bg">
        <div className="gx-container gx-split">
          <div>
            <h2>{labels[lang][2]}</h2>
            <p className="gx-lead">
              {en
                ? 'Start from what you hear on the timeline—free with your own AI API key, zero Gigra credits.'
                : '從你聽見的問題出發，使用自有 AI API 金鑰協作，不扣 Gigra 點數。'}
            </p>
            <Steps lang={lang} />
            <p className="gx-ai-text">
              {en ? 'Every change is saved to the version lane.' : '每一次修改都保留在版本軌，隨時 A/B 對照。'}
            </p>
          </div>
          <Shot crop="ai" lang={lang} />
        </div>
      </section>

      <Cta lang={lang} />
    </>
  );
}

function PageHeading({ lang, title, text }) {
  return (
    <section className="gx-page-heading">
      <div className="gx-container">
        <nav className="gx-breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : '麵包屑'}>
          <a href={pathFor(lang)}>{labels[lang][0]}</a>
          <span aria-hidden="true"> / </span>
          <span>{title}</span>
        </nav>
        <h1>{title}</h1>
        {text && <p className="gx-lead">{text}</p>}
      </div>
    </section>
  );
}

function Features({ lang }) {
  const en = lang === 'en';
  const groups = [
    [en ? 'Recording and arranging' : '錄音與編排', 'recording', [0, 1, 2], 'music'],
    [en ? 'Mixing and sound' : '混音與聲音', 'mixing', [3, 4, 5, 6], 'sliders'],
    [en ? 'Video and export' : '影片配樂與匯出', 'export', [7, 8], 'audio'],
    [en ? 'AI assistance' : 'AI 輔助與生態', 'assist', [9, 10, 11], 'audio'],
  ];
  const icons = { music: Music2, sliders: SlidersHorizontal, audio: AudioLines };

  return (
    <>
      <PageHeading
        lang={lang}
        title={en ? 'A complete Mac DAW with human-led AI.' : '完整的 Mac 原生 DAW，加上可控的 AI 協作'}
        text={content[lang].intro[0]}
      />
      <div className="gx-container">
        <nav className="gx-anchor-nav" aria-label={en ? 'Feature sections' : '功能章節'}>
          {[
            ['light', en ? 'Lightweight' : '輕量實測'],
            ...groups.map(([name, id]) => [id, name]),
            ['cloud', en ? 'Cloud AI' : '雲端 AI'],
            ['requirements', en ? 'Requirements' : '系統需求'],
          ].map(([id, name]) => (
            <a key={id} href={`#${id}`}>
              {name}
            </a>
          ))}
        </nav>
        <a className="gx-panel gx-highlight gx-split" href={pathFor(lang, 'features/ai')}>
          <div>
            <h2>{labels[lang][2]}</h2>
            <p>
              {en
                ? 'Listen, describe, get a proposal, choose and compare A/B. Free, using no Gigra credits.'
                : '聽、說、AI 提出改法、你選、對照聽。免費，不扣 Gigra 點數。'}
            </p>
            <span className="gx-more">
              {en ? 'See all five steps' : '查看完整五步驟'} <ArrowRight size={17} aria-hidden="true" />
            </span>
          </div>
          <Shot lang={lang} crop="ai" />
        </a>
      </div>

      <Light lang={lang} />

      {groups.map(([title, id, indexes, iconKey], group) => {
        const GroupIcon = icons[iconKey];
        return (
          <section className="gx-section" id={id} key={id}>
            <div className={`gx-container ${group < 2 ? 'gx-split' : ''}`}>
              <div>
                <GroupIcon size={26} aria-hidden="true" />
                <h2 style={{ marginTop: 10 }}>{title}</h2>
                <dl className="gx-feature-list">
                  {indexes.map((index) => {
                    const [name, text] = content[lang].features[index];
                    return (
                      <div key={name}>
                        <dt>{name}</dt>
                        <dd>
                          {text}
                          {index === 9 && (
                            <p className="gx-ai-text">
                              {en
                                ? 'No Gigra credits required. Your AI provider bills usage directly.'
                                : '不扣 Gigra 點數；AI 服務用量由你選擇的供應商計費。'}
                            </p>
                          )}
                          {index === 10 && (
                            <p>
                              <a href={`${pathFor(lang, 'manual')}#mcp`}>
                                {en ? 'MCP setup guide' : 'MCP 連線設定'} →
                              </a>
                            </p>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
              {group < 2 && <Shot lang={lang} crop={group === 0 ? 'timeline' : 'full'} />}
            </div>
          </section>
        );
      })}

      <section className="gx-section gx-muted-bg" id="cloud">
        <div className="gx-container">
          <h2>{en ? 'Cloud AI (0.4 Private Testing)' : '雲端 AI（0.4 封閉私測中）'}</h2>
          <div className="gx-grid gx-three">
            {content[lang].cloud.map(([title, text]) => (
              <div className="gx-panel" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 24 }}>
            {en
              ? 'Cloud AI is currently in 0.4 private testing. Before every job Gigra shows the maximum credit cost and starts only after you confirm; failed jobs refund automatically. Generated audio lands on a muted candidate track.'
              : '雲端 AI 目前處於 0.4 封閉私測階段。每次執行前均先顯示點數上限並經你確認才開始，失敗自動退點，結果以靜音候選軌放入時間軸供你試聽。'}
          </p>
          <a className="gx-more" href={pathFor(lang, 'pricing')}>
            {en ? 'View pricing & credit overview' : '查看價格與點數規劃'} →
          </a>
        </div>
      </section>

      <PrivacyBoundary lang={lang} />
      <Requirements lang={lang} />
      <Cta lang={lang} />
    </>
  );
}

function Ai({ lang }) {
  const en = lang === 'en';
  return (
    <>
      <PageHeading
        lang={lang}
        title={labels[lang][2]}
        text={
          en
            ? 'When something sounds off in a mix or lyric line, Gigra breaks the fix into five transparent steps on the timeline.'
            : '當歌曲裡有個地方聽起來怪怪的，Gigra 把修改過程拆成五個透明步驟，全部留在同一條時間軸。'
        }
      />
      <div className="gx-container">
        <Steps lang={lang} />
        <p className="gx-ai-text">
          {en
            ? 'Free collaboration flow — uses no Gigra credits. Your Anthropic or OpenAI provider bills API usage directly.'
            : '這套協作流程免費，不扣 Gigra 點數；使用之 Anthropic 或 OpenAI API 用量由該服務商計費。'}
        </p>
      </div>
      <Steps lang={lang} full />
      <section className="gx-section gx-muted-bg">
        <div className="gx-container gx-split">
          <h2>{en ? 'Nothing changes until you accept.' : 'AI 不會在你未同意時改動作品。'}</h2>
          <div>
            <h3>{en ? 'Connect via gigra-mcp' : '透過 gigra-mcp 從外部 AI 客戶端提案'}</h3>
            <p>
              {en
                ? 'Connect Claude Desktop, Claude Code or Codex over local MCP to inspect the song and propose edits, then approve or reject inside Gigra. Off by default.'
                : '用 Claude Desktop、Claude Code 或 Codex 透過本機 MCP 讀取工程並提出修改，回到 Gigra 決定接受或拒絕。預設關閉。'}
            </p>
            <a className="gx-more" href={`${pathFor(lang, 'manual')}#mcp`}>
              {en ? 'Read MCP setup guide' : '閱讀 MCP 設定方式'} →
            </a>
          </div>
        </div>
      </section>
      <Cta lang={lang} />
    </>
  );
}

function Faq({ lang }) {
  const en = lang === 'en';
  return (
    <section className="gx-section" id="faq">
      <div className="gx-container">
        <h2>{en ? 'Frequently asked questions' : '常見問題'}</h2>
        <div className="gx-faq">
          {faqFor(lang).map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing({ lang }) {
  const en = lang === 'en';
  const plans = [
    [en ? 'Standard pack (planned)' : '標準包（規劃中）', 'NT$450', en ? '12 months' : '購買後 12 個月'],
    [en ? 'Large pack (planned)' : '大量包（規劃中）', 'NT$1,200', en ? '12 months' : '購買後 12 個月'],
  ];

  return (
    <>
      <PageHeading
        lang={lang}
        title={labels[lang][3]}
        text={
          en
            ? 'One-time US$99.99 (NT$3,490) with free 1.x updates, 30-day trial, 3 Macs and 90-day offline grace. Founder price NT$2,490 during March 2027 early access.'
            : 'Gigra 正式買斷 NT$3,490（US$99.99），1.x 更新免費、30 天試用、3 台 Mac、90 天離線寬限；2027 年 3 月搶先體驗創始價 NT$2,490。'
        }
      />
      <div className="gx-container gx-pricing-grid">
        <div className="gx-panel">
          <h2>{en ? 'DAW Perpetual License' : 'DAW 買斷授權'}</h2>
          <p className="gx-price">{en ? 'US$99.99' : 'NT$3,490'}</p>
          <p>
            {en
              ? 'Paid early access founder price: NT$2,490 (opens March 2027). Currently in 0.4 private testing—not charging publicly yet.'
              : '2027 年 3 月付費搶先體驗創始價 NT$2,490。目前處於 0.4 封閉私測階段，尚未公開收費。'}
          </p>
          <ul className="gx-checks">
            {[
              en ? 'All local DAW features & Audio Unit support' : '包含完整本機 DAW 功能與 Audio Unit 外掛支援',
              en ? 'Free 1.x updates; upgrade pricing for 2.0' : '1.x 版更新免費，2.0 另提供升級方案',
              en ? '30-day free trial (7-day offline trial)' : '30 天免費試用（支援 7 天離線試用）',
              en ? 'Up to 3 Macs per license · 90-day offline grace' : '單份授權可用於 3 台 Mac · 90 天離線寬限',
              en ? 'Sparkle checks for updates and asks before installing' : 'Sparkle 檢查更新，先詢問不自動強迫安裝',
            ].map((text) => (
              <li key={text}>
                <Check size={18} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
          <a className="gx-button" href={pathFor(lang, 'waitlist')}>
            {en ? 'Join waitlist' : '加入候補名單'}
          </a>
        </div>

        <div className="gx-panel">
          <h2>{en ? 'Cloud AI Credits (Planned)' : '雲端 AI 點數（規劃中）'}</h2>
          <div className="gx-table-wrap" role="region" aria-label={en ? 'Credit plans' : '點數規劃'} tabIndex="0">
            <table>
              <caption>
                {en
                  ? 'Not on sale yet. Planned to be processed via Polar (Merchant of Record); exact tax and credit counts will be shown at checkout before launch.'
                  : '目前尚未公開販售。規劃由登錄商 Polar 代收，實際稅額與各包點數明細將於公開販售前於結帳頁公告。'}
              </caption>
              <thead>
                <tr>
                  {(en ? ['Pack', 'Planned price', 'Validity'] : ['方案', '規劃價格', '效期']).map((text) => (
                    <th scope="col" key={text}>
                      {text}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {plans.map(([name, price, validity]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{price}</td>
                    <td>{validity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="gx-fine" style={{ marginTop: 18 }}>
            {en
              ? 'Each cloud job displays its maximum credit cap before starting. Failed jobs refund automatically; credits spent on completed jobs are non-refundable.'
              : '每次雲端 AI 工作執行前顯示點數上限；工作失敗自動退點，已用於完成工作的點數不退款。'}
          </p>
        </div>
      </div>

      <section className="gx-section">
        <div className="gx-container">
          <h2>{en ? 'What is included vs. what uses credits' : '買斷包含項目與點數用途對照'}</h2>
          <div className="gx-table-wrap" role="region" aria-label={en ? 'License comparison' : '授權對照'} tabIndex="0">
            <table>
              <thead>
                <tr>
                  {(en ? ['Capability', 'DAW License', 'Cloud Credits'] : ['功能項目', 'DAW 買斷授權', '雲端 AI 點數']).map(
                    (text) => (
                      <th scope="col" key={text}>
                        {text}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    en ? 'Multitrack recording, MIDI, mixing, automation, instruments, video, export' : '多軌錄音、MIDI、混音、自動化、樂器、影片配樂與匯出',
                    en ? 'Included (offline)' : '包含（離線執行）',
                    en ? 'None' : '不需要',
                  ],
                  [
                    labels[lang][2],
                    en ? 'Included (your own API key)' : '包含（使用自有 API 金鑰）',
                    en ? 'None; provider bills API directly' : '不需要；由你所選 AI 服務商計費',
                  ],
                  [
                    en ? 'SoulX (vocal.sing, vocal.retake) & ACE (song.generate)' : 'SoulX（vocal.sing、vocal.retake）與 ACE（song.generate）',
                    en ? '0.4 private testing' : '0.4 封閉私測中',
                    en ? 'Account & credits once launched' : '公開開放後登入帳號並依上限扣點',
                  ],
                  [
                    en ? '1.x updates & 90-day offline grace' : '1.x 版更新與 90 天離線寬限',
                    en ? 'Included' : '包含',
                    en ? 'None' : '不需要',
                  ],
                ].map((row) => (
                  <tr key={row[0]}>
                    <th scope="row">{row[0]}</th>
                    <td>{row[1]}</td>
                    <td>{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Faq lang={lang} />
      <Cta lang={lang} />
    </>
  );
}

function Waitlist({ lang }) {
  const en = lang === 'en';
  return (
    <>
      <section className="gx-hero">
        <div className="gx-container gx-split">
          <div>
            <img src={appIcons.svg} width="84" height="84" alt="Gigra" />
            <span className="gx-badge" style={{ marginTop: 18 }}>
              {en ? 'Early access March 2027' : '2027 年 3 月付費搶先體驗'}
            </span>
            <h1>{en ? 'Join the Gigra waitlist' : '加入 Gigra 候補名單'}</h1>
            <p className="gx-lead">
              {en
                ? 'Native Mac DAW with human-led AI. Paid early access opens March 2027 at NT$2,490 founder price (regular US$99.99 / NT$3,490).'
                : 'AI 與人類協作的 Mac 原生 DAW。預計 2027 年 3 月開放付費搶先體驗（創始價 NT$2,490，正式買斷 NT$3,490）。'}
            </p>
            <form
              className="gx-waitlist"
              onSubmit={(event) => event.preventDefault()}
              aria-describedby="waitlist-status waitlist-pdpa"
            >
              <fieldset disabled>
                <legend>{en ? 'Waitlist notification' : '搶先體驗通知登記'}</legend>
                <label htmlFor="gigra-email">Email</label>
                <div className="gx-actions">
                  <input
                    id="gigra-email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="off"
                  />
                  <button className="gx-button" type="submit">
                    {en ? 'Deploying channel' : '通道部署中'}
                  </button>
                </div>
              </fieldset>
              <p id="waitlist-status" className="gx-pending">
                {en
                  ? 'The waitlist submission channel is being deployed and will be enabled here once ready. No email is collected yet.'
                  : '候補名單收件通道部署中，開放後將於此啟用。目前不收集任何電子郵件。'}
              </p>
              <p id="waitlist-pdpa" className="gx-pdpa-notice">
                {en ? (
                  <>
                    This email is used solely to notify you about Gigra early access availability and the March 2027 founder price launch, with no other marketing use. You may unsubscribe or request deletion anytime via{' '}
                    <a href="mailto:info@dudustudio.monster">info@dudustudio.monster</a>. See the{' '}
                    <a href={pathFor(lang, 'privacy')}>Gigra Privacy Policy</a>.
                  </>
                ) : (
                  <>
                    此信箱僅用於通知 Gigra 搶先體驗資格與 2027-03 創始價開賣資訊，不作其他行銷用途，您可隨時來信{' '}
                    <a href="mailto:info@dudustudio.monster">info@dudustudio.monster</a> 退訂刪除。詳見{' '}
                    <a href={pathFor(lang, 'privacy')}>Gigra 隱私權政策</a>。
                  </>
                )}
              </p>
            </form>
          </div>

          <div className="gx-panel">
            <h2>{en ? 'At a glance' : '版本與規格摘要'}</h2>
            <dl className="gx-feature-list">
              {[
                [en ? 'License' : '授權方式', en ? 'NT$2,490 founder price · US$99.99 / NT$3,490 regular' : '創始價 NT$2,490 · 正式買斷 NT$3,490 / US$99.99'],
                [en ? 'Trial & devices' : '試用與裝置', en ? '30-day trial (7-day offline) · 3 Macs · 90-day offline grace' : '30 天試用（離線 7 天）· 3 台 Mac · 90 天離線寬限'],
                [en ? 'Platform' : '系統需求', en ? 'Apple silicon Mac, macOS 15+ only' : '僅支援 Apple silicon Mac、macOS 15 以上'],
                [en ? 'Measured memory' : '輕量實測', en ? '~315 MB (64 tracks) · ~373 MB (200-track mixer)' : '64 軌約 315 MB · 200 軌混音台約 373 MB'],
              ].map(([title, text]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="gx-section gx-muted-bg">
        <div className="gx-container">
          <h2>{en ? 'Downloads & documentation' : '下載與文件入口'}</h2>
          <div className="gx-grid gx-three">
            <div className="gx-panel">
              <h3>{en ? 'Download Gigra' : '下載 Gigra'}</h3>
              <button className="gx-button gx-secondary" type="button" disabled>
                {en ? 'Opens March 2027' : '預計 2027-03 開放'}
              </button>
              <p className="gx-fine" style={{ marginTop: 12 }}>
                {en
                  ? 'Signed Apple silicon macOS installer and Polar licensing will be published when paid early access opens.'
                  : '付費搶先體驗開放後提供 Apple silicon macOS 安裝檔與 30 天免費試用。'}
              </p>
            </div>
            <a className="gx-panel" href={pathFor(lang, 'release-notes')}>
              <h3>{labels[lang][5]}</h3>
              <p>{en ? 'Track 0.4 private testing and 0.2.0 changes.' : '檢視 0.4 私測狀態與 0.2.0 變更紀錄。'}</p>
              <span className="gx-more">
                {en ? 'Read notes' : '閱讀紀錄'} <ArrowRight size={16} aria-hidden="true" />
              </span>
            </a>
            <a className="gx-panel" href={pathFor(lang, 'manual')}>
              <h3>{labels[lang][6]}</h3>
              <p>{en ? 'Five-step AI workflow and gigra-mcp setup.' : '五步驟 AI 協作與 gigra-mcp 設定。'}</p>
              <span className="gx-more">
                {en ? 'Read manual' : '閱讀手冊'} <ArrowRight size={16} aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </section>

      <Requirements lang={lang} />
    </>
  );
}

const releaseItems = {
  'zh-TW': [
    ['圍著歌曲一起討論', '播放時留下聽感筆記，在時間軸打開協作泡泡。右側集中協作、候選、筆記與檢閱器，修改前先預覽。'],
    ['版本看得見，也回得去', '新增版本軌，以作者配色區分修改；版本太密時合併顯示。點選切換，搭配 A/B 對照聽。'],
    ['MCP 提案，由你接受', '自己的 AI 客戶端可以讀取工程，提出混音、MIDI、編排或歌詞修改。連線預設關閉，每次需核准，作品修改要在 App 接受。'],
    ['用樂譜編輯 MIDI', '新增樂譜分頁，支援譜號、顯示量化、雙聲部與歌詞，可匯出 PDF、列印或匯出 MusicXML 4.0。'],
    ['片段格與場景啟動', '音訊與 MIDI 片段可依拍或小節啟動，也能將演出錄成可復原的時間軸區段。'],
    ['巨集與多區域取樣器', '每軌最多八顆巨集控制多個參數。取樣器加入鍵盤與力度分層、輪替群組與放鍵音色。'],
    ['鍵盤、VoiceOver 與控制台', '補上編曲區與鋼琴捲簾的輔助使用動作、焦點導覽與狀態通知，新增 MCU 控制台配對與回饋。'],
  ],
  en: [
    ['Discuss the song in context', 'Drop listening notes during playback and open a collaboration bubble on the timeline. Collaboration, proposals, notes and inspector share the right panel.'],
    ['See and revisit your versions', 'A version lane uses author colors, groups dense history and lets you switch versions alongside A/B comparison.'],
    ['MCP proposals, accepted by you', 'Your AI client can read the project and propose mix, MIDI, arrangement or lyric edits. Connections are off by default and require approval in the app.'],
    ['Edit MIDI as a score', 'A score tab adds clefs, display quantization, two voices and lyrics, with PDF export, printing and MusicXML 4.0 export.'],
    ['Launch clips and scenes', 'Trigger audio and MIDI clips on beats or bars and record performances into undoable timeline regions.'],
    ['Macros and multi-zone sampling', 'Up to eight macros per track control multiple parameters. The sampler adds key/velocity layers, round-robin groups and release samples.'],
    ['Keyboard, VoiceOver and control surfaces', 'Added accessibility actions, focus navigation and status announcements, plus MCU control-surface pairing and feedback.'],
  ],
};

function Releases({ lang }) {
  const en = lang === 'en';
  return (
    <>
      <PageHeading
        lang={lang}
        title={labels[lang][5]}
        text={en ? 'Transparent release milestones from private testing onward.' : '每一階段的實際進度與變更紀錄。'}
      />
      <div className="gx-container gx-reading">
        <article className="gx-release">
          <div className="gx-release-title">
            <h2>0.4 Private Preview</h2>
            <span className="gx-badge">{en ? 'In private testing' : '封閉私測中'}</span>
          </div>
          <p>
            {en
              ? 'Active private-testing branch validating SoulX (vocal.sing, vocal.retake) and ACE (song.generate) cloud workflows on RunPod US-IL-1, Apple & Google sign-in, gigra-mcp naming, and 315 MB / 373 MB memory baselines.'
              : '現行封閉私測分支，驗證 RunPod（US-IL-1）雲端 SoulX（vocal.sing、vocal.retake）與 ACE（song.generate）流程、Apple 與 Google 登入、gigra-mcp 正式命名與 315 MB / 373 MB 記憶體基準。'}
          </p>
        </article>
        <article className="gx-release">
          <div className="gx-release-title">
            <h2>0.2.0</h2>
            <time dateTime="2026-12-04">2026-12-04</time>
          </div>
          <p className="gx-lead">
            {en
              ? 'First external test version under the Gigra name, centered on timeline AI collaboration.'
              : '第一個以 Gigra 命名的對外測試版，介面聚焦於時間軸 AI 協作。'}
          </p>
          {releaseItems[lang].map(([title, text]) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </section>
          ))}
        </article>
      </div>
      <Cta lang={lang} />
    </>
  );
}

function Manual({ lang }) {
  const en = lang === 'en';
  const binary = '/Applications/Gigra.app/Contents/MacOS/gigra-mcp';
  return (
    <>
      <PageHeading
        lang={lang}
        title={labels[lang][6]}
        text={
          en
            ? 'Start a project, follow the five-step AI workflow, and connect your local MCP client.'
            : '從第一個工程開始，聽見問題、與 AI 協作修改，或透過 gigra-mcp 連接外部客戶端。'
        }
      />
      <div className="gx-container gx-manual">
        <nav className="gx-manual-nav" aria-label={en ? 'Manual chapters' : '手冊章節'}>
          {[
            ['start', en ? 'Getting started' : '開始使用'],
            ['workflow', en ? 'AI collaboration' : '五步驟 AI 協作'],
            ['mcp', 'MCP (gigra-mcp)'],
            ['requirements', en ? 'Requirements' : '系統需求'],
          ].map(([id, title]) => (
            <a href={`#${id}`} key={id}>
              {title}
            </a>
          ))}
        </nav>
        <div className="gx-reading">
          <section id="start">
            <h2>{en ? 'Getting started' : '開始使用'}</h2>
            <p className="gx-pending">
              {en
                ? 'Public downloads open with paid early access in March 2027 (30-day free trial included).'
                : '公開下載將於 2027 年 3 月付費搶先體驗開放時提供（含 30 天免費試用）。'}
            </p>
            <ol>
              {(en
                ? [
                    'Open Gigra on an Apple silicon Mac (macOS 15+) and create or open a project.',
                    'Select your audio input and output device in Preferences before recording.',
                    'Record audio, import stems or add MIDI tracks and arrange on the timeline.',
                    'Save locally, revisit edits in the version lane with A/B playback, and export audio or MIDI.',
                  ]
                : [
                    '於 Apple silicon Mac（macOS 15 以上）開啟 Gigra，建立新工程或開啟既有工程。',
                    '錄音前於偏好設定選擇音訊輸入與輸出裝置。',
                    '錄音、匯入素材或新增 MIDI 樂器軌，在時間軸編排歌曲。',
                    '儲存於本機，透過版本軌與 A/B 對照檢視修改，最後匯出音訊或 MIDI。',
                  ]
              ).map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ol>
          </section>

          <section id="workflow">
            <h2>{en ? 'Five steps for AI collaboration' : '五步驟 AI 協作'}</h2>
            <ol className="gx-manual-steps">
              {content[lang].flow.map(([title, text]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <p className="gx-ai-text">
              {en
                ? 'Free collaboration, using no Gigra credits. Your AI provider bills API calls directly.'
                : '協作功能免費，不扣 Gigra 點數；API 呼叫由你設定的供應商計費。'}
            </p>
          </section>

          <section id="mcp">
            <h2>{en ? 'Connect your MCP client (gigra-mcp)' : '連接你的 MCP 客戶端（gigra-mcp）'}</h2>
            <p>
              {en
                ? 'Gigra ships with gigra-mcp. External connections are off by default. Start your AI client yourself; every connection and edit proposal requires your explicit approval inside Gigra.'
                : 'Gigra 內附 gigra-mcp，外部連線預設關閉。請自行啟動 AI 客戶端；每次連線與修改提案皆須於 Gigra 內核准才會生效。'}
            </p>
            <ol>
              {(en
                ? [
                    'Open Gigra and your project.',
                    'In Preferences → AI connections, enable Allow external AI connections.',
                    'Copy the snippet generated from your actual Gigra.app path.',
                    'Reconnect your client and approve the request inside Gigra (requests expire after 60 seconds).',
                  ]
                : [
                    '開啟 Gigra 與工程檔。',
                    '到「偏好設定 → AI 連線」開啟「允許外部 AI 連線」。',
                    '從偏好設定複製符合實際安裝路徑的設定片段。',
                    '在客戶端重新連線並回到 Gigra 核准（60 秒未回應自動拒絕）。',
                  ]
              ).map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ol>

            <h3>Claude Code</h3>
            <pre>
              <code>{`claude mcp add gigra -- "${binary}"`}</code>
            </pre>

            <h3>Codex</h3>
            <p>
              {en ? 'Add to' : '加入'} <code>~/.codex/config.toml</code>:
            </p>
            <pre>
              <code>{`[mcp_servers.gigra]\ncommand = "${binary}"`}</code>
            </pre>

            <h3>Claude Desktop</h3>
            <pre>
              <code>{JSON.stringify({ mcpServers: { gigra: { command: binary } } }, null, 2)}</code>
            </pre>

            <h3>{en ? 'Try a safe first proposal' : '先試一個小提案'}</h3>
            <blockquote>
              {en
                ? 'Check available operations with get_operations. Propose lowering the master output by one decibel and wait for me to accept it in Gigra.'
                : '先用 get_operations 確認權限，提案將主輸出降低 1 dB，等我在 Gigra 接受。'}
            </blockquote>
          </section>
        </div>
      </div>
      <Requirements lang={lang} />
    </>
  );
}

function LegalPage({ lang, docKey }) {
  const en = lang === 'en';
  const doc = gigraLegal[docKey][lang];
  const legalRoutes = [
    ['privacy', labels[lang][7]],
    ['terms', labels[lang][8]],
    ['refund', labels[lang][9]],
  ];

  return (
    <>
      <PageHeading
        lang={lang}
        title={doc.title}
        text={`${en ? 'Last updated:' : '最後更新：'} ${doc.updated} · ${ecosystem.legalEntity.nameEn} (${ecosystem.legalEntity.nameZh})`}
      />
      <div className="gx-container gx-reading gx-legal-doc">
        <p className="gx-legal-notice">{doc.notice}</p>
        <nav className="gx-legal-links" aria-label={en ? 'Gigra legal documents' : 'Gigra 法務文件'}>
          {legalRoutes.map(([slug, label]) => (
            <a
              key={slug}
              href={pathFor(lang, slug)}
              aria-current={docKey === slug ? 'page' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>

        {doc.sections.map((section) => (
          <section className="gx-legal-section" key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.list && (
              <ul>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  );
}

export default function Gigra({ lang = 'zh-TW', page = '' }) {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const en = lang === 'en';
  const titles = labels[lang];
  const { legalEntity, footerEndorsement } = ecosystem;
  const year = new Date().getFullYear();

  useEffect(() => {
    if (!menu) return undefined;
    const close = (event) => {
      if (event.key === 'Escape') {
        setMenu(false);
        menuRef.current?.focus();
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);

  const views = {
    '': Home,
    features: Features,
    'features/ai': Ai,
    pricing: Pricing,
    waitlist: Waitlist,
    'release-notes': Releases,
    manual: Manual,
    privacy: (props) => <LegalPage {...props} docKey="privacy" />,
    terms: (props) => <LegalPage {...props} docKey="terms" />,
    refund: (props) => <LegalPage {...props} docKey="refund" />,
  };
  const View = pages.includes(page) ? views[page] : null;
  const closeMenu = () => setMenu(false);

  return (
    <div className="gx-site">
      <a className="gx-skip" href="#gigra-main">
        {en ? 'Skip to content' : '跳到主要內容'}
      </a>
      <header className="gx-nav">
        <div className="gx-container gx-nav-inner">
          <a className="gx-brand" href={pathFor(lang)} onClick={closeMenu}>
            <img src={appIcons.svg} width="40" height="40" alt="" />
            <span>Gigra</span>
          </a>

          <nav
            id="gigra-navigation"
            className={`gx-navigation ${menu ? 'is-open' : ''}`}
            aria-label={en ? 'Main navigation' : '主選單'}
          >
            <a href={`${pathFor(lang)}#status`} onClick={closeMenu}>
              {en ? 'Progress' : '目前進度'}
            </a>
            <a href={`${pathFor(lang)}#demos`} onClick={closeMenu}>
              {en ? 'Demos' : '實錄試聽'}
            </a>
            <a
              aria-current={page === 'features' ? 'page' : undefined}
              href={pathFor(lang, 'features')}
              onClick={closeMenu}
            >
              {titles[1]}
            </a>
            <a
              aria-current={page === 'pricing' ? 'page' : undefined}
              href={pathFor(lang, 'pricing')}
              onClick={closeMenu}
            >
              {titles[3]}
            </a>
            <a
              aria-current={page === 'manual' ? 'page' : undefined}
              href={pathFor(lang, 'manual')}
              onClick={closeMenu}
            >
              {titles[6]}
            </a>
          </nav>

          <a
            className="gx-language"
            href={pathFor(en ? 'zh-TW' : 'en', page)}
            lang={en ? 'zh-TW' : 'en'}
            hrefLang={en ? 'zh-TW' : 'en'}
            onClick={closeMenu}
          >
            {en ? '繁中' : 'EN'}
          </a>
          <a className="gx-button gx-nav-cta" href={pathFor(lang, 'waitlist')} onClick={closeMenu}>
            {en ? 'Join waitlist' : '加入候補名單'}
          </a>
          <button
            ref={menuRef}
            type="button"
            className="gx-menu"
            aria-label={en ? (menu ? 'Close menu' : 'Open menu') : menu ? '關閉選單' : '開啟選單'}
            aria-expanded={menu}
            aria-controls="gigra-navigation"
            onClick={() => setMenu((prev) => !prev)}
          >
            {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </header>

      <main id="gigra-main" tabIndex="-1">
        {View ? (
          <View lang={lang} />
        ) : (
          <>
            <PageHeading lang={lang} title={en ? 'Page not found' : '找不到頁面'} />
            <div className="gx-container" style={{ paddingBottom: 72 }}>
              <a className="gx-button" href={pathFor(lang)}>
                {en ? 'Back to Gigra' : '回到 Gigra 首頁'}
              </a>
            </div>
          </>
        )}
      </main>

      <footer className="gx-footer">
        <div className="gx-container">
          <div className="gx-footer-grid">
            <div>
              <a className="gx-brand" href={pathFor(lang)}>
                <img src={appIcons.svg} width="40" height="40" alt="" />
                Gigra
              </a>
              <p>
                {en ? footerEndorsement.subsiteEn : footerEndorsement.subsiteZh}
                <br />
                {en
                  ? `Tax ID ${legalEntity.taxId} · ${legalEntity.addressEn}`
                  : `統一編號 ${legalEntity.taxId} · ${legalEntity.addressZh}`}
              </p>
              <a href={en ? '/en/' : '/'} style={{ textDecoration: 'underline' }}>
                {legalEntity.nameEn}
              </a>
            </div>

            <nav aria-label={en ? 'Product pages' : '產品頁面'}>
              <h2>{en ? 'Product' : '產品'}</h2>
              {[0, 1, 2, 3, 4].map((index) => (
                <a key={index} href={pathFor(lang, pages[index])}>
                  {titles[index]}
                </a>
              ))}
            </nav>

            <nav aria-label={en ? 'Resources' : '資源'}>
              <h2>{en ? 'Resources' : '資源'}</h2>
              <a href={`${pathFor(lang, 'features')}#requirements`}>
                {en ? 'System requirements' : '系統需求'}
              </a>
              <a href={`${pathFor(lang, 'pricing')}#faq`}>{en ? 'FAQ' : '常見問題'}</a>
              {[5, 6].map((index) => (
                <a key={index} href={pathFor(lang, pages[index])}>
                  {titles[index]}
                </a>
              ))}
            </nav>

            <div>
              <h2>{en ? 'Contact & Legal' : '聯絡與法律條款'}</h2>
              <a href={`mailto:${legalEntity.legalEmail}`}>{legalEntity.legalEmail}</a>
              <a href={pathFor(lang, 'privacy')}>{titles[7]}</a>
              <a href={pathFor(lang, 'terms')}>{titles[8]}</a>
              <a href={pathFor(lang, 'refund')}>{titles[9]}</a>
              <p className="gx-fine" style={{ marginTop: 10 }}>
                {en
                  ? 'Private testing phase — not charging publicly yet. Full sale and refund rules will be published before March 2027.'
                  : '私測階段不對外收費，完整銷售與退款細則將於 2027-03 公開販售前公告。'}
              </p>
            </div>
          </div>

          <div className="gx-footer-bottom">
            <p>
              {(en ? footerEndorsement.en : footerEndorsement.zh).replace('{year}', String(year))}
            </p>
            <p>
              {en
                ? 'This website uses cookieless Plausible Analytics (EU processor) with no tracking cookies.'
                : '本網站使用無 Cookie 之 Plausible Analytics（歐盟處理者）統計匿名流量，不設定追蹤 Cookie。'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
