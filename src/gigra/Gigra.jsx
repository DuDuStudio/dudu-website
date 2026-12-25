import { WaitlistAction, WaitlistForm } from './WaitlistForm';
import { DemosSection } from './DemoPlayerSection';
import { HERO_CAPTURE } from './demosData';
import ParallaxStage from '../components/ParallaxStage';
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
} from 'lucide-react';
import content from './content.json';
import { gigraLegal } from './legalContent';
import ecosystem from '../data/ecosystem.json';
import preview from './app-preview.html?raw';
import {
  extractUtmSearch,
  faqFor,
  icons as appIcons,
  isWaitlistAction,
  labels,
  pages,
  pathFor,
  waitlistPathWithUtm,
} from './data';
import './gigra.css';

// Pure in-memory session UTM query (zero Cookie, zero Storage, client-only).
let sessionUtmSearch = '';

function HeroShot({ lang }) {
  return (
    <figure className="gx-shot gx-shot-hero">
      <div className="gx-shot-frame">
        <picture>
          <source srcSet={HERO_CAPTURE.webpSrc} type="image/webp" />
          <img
            src={HERO_CAPTURE.pngSrc}
            width={HERO_CAPTURE.width}
            height={HERO_CAPTURE.height}
            alt={HERO_CAPTURE.alt[lang]}
            loading="lazy"
          />
        </picture>
      </div>
      <figcaption>{HERO_CAPTURE.caption[lang]}</figcaption>
    </figure>
  );
}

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
            ? 'Gigra multi-track workspace illustrative preview: tracks, timeline, version lane and muted candidate track'
            : 'Gigra 多軌工作區介面示意圖：音軌、時間軸、版本軌與靜音候選軌'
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
          ? 'Gigra 07A workspace layout illustrative preview (Chinese UI)'
          : 'Gigra 07A 多軌工作區介面示意圖'}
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
            ? 'Gigra is in 0.4.0 private testing and not on public sale yet. Here is the exact line between what works today and what is planned.'
            : 'Gigra 目前處於 0.4.0 封閉私測階段，尚未公開販售。以下清楚區分已就緒功能、私測能力與發售里程碑。'}
        </p>
        <div className="gx-grid gx-four">
          {cards.map((card) => (
            <article className={`gx-status-col gx-status-col--${card.tone}`} key={card.stage}>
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

function Light({ lang }) {
  const en = lang === 'en';
  return (
    <section className="gx-section gx-light" id="light">
      <div className="gx-container">
        <h2>
          {en
            ? 'Native Apple silicon core built to stay light'
            : '為 Apple silicon 打造的輕量原生核心'}
        </h2>
        <p className="gx-lead">
          {en
            ? 'Tracks play pre-rendered audio by default. Only the track you are actively editing loads its live Audio Unit plug-ins, keeping projects local on your Mac.'
            : '每一軌平常播放預先算好的音訊，只有你正在編輯的那一軌載入即時 Audio Unit 外掛，工程檔預設完全留在本機 Mac。'}
        </p>

        <div className="gx-split gx-explain">
          <div>
            <h3>{en ? 'Audition the full mix while editing one track' : '編輯單軌時流暢聆聽完整編曲'}</h3>
            <p>
              {en
                ? 'Designed for macOS 15+ on Apple silicon with a 16 ms UI frame target across the timeline, mixer, and piano roll. Full formal memory benchmarks will be published once the original benchmark report is finalized.'
                : '專為 Apple silicon 與 macOS 15 以上打造，時間軸、混音台與鋼琴捲簾皆以低延遲回應為目標；完整記憶體與回歸基準數據將於原始基準報告定稿後公開。'}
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
        <div className="gx-boundary-block">
          <div className="gx-boundary-head">
            <ShieldCheck size={22} aria-hidden="true" />
            <h2>{en ? 'Cloud AI and privacy boundary' : '雲端處理誠實邊界（RunPod US-IL-1）'}</h2>
          </div>
          <ul className="gx-boundary-list">
            <li>
              {en
                ? 'Local-first projects: your DAW projects and recordings stay on your Mac by default. We never train AI models on your audio, vocals, or lyrics, and current 0.4 test builds include zero usage telemetry.'
                : '工程檔預設留在本機 Mac：不拿你的錄音、人聲或歌詞訓練 AI 模型，目前 0.4 測試版亦為 0 筆使用統計程式碼。'}
            </li>
            <li>
              {en ? (
                <>
                  RunPod US-IL-1 processing and cleanup (cloud AI only; does not apply when connecting directly with your own Anthropic or OpenAI API key): when you actively run cloud SoulX or ACE jobs, required input audio, reference vocals (limited to your own or explicitly authorized recordings), MIDI, lyrics, and parameters are staged in Taiwan (Google Cloud asia-east1), processed on RunPod GPU hosts in Illinois, USA (US-IL-1), and deleted upon job completion. Taiwan staging includes automatic retry with a roughly 1-day cleanup rule, and generated outputs are cleaned up after roughly 7 days. See the{' '}
                  <a className="gx-more-inline" href={pathFor(lang, 'privacy')}>
                    Gigra Privacy Policy
                  </a>
                  .
                </>
              ) : (
                <>
                  美國伊利諾州 RunPod（US-IL-1）處理與清理（僅限雲端 SoulX／ACE 任務，自有 Anthropic 或 OpenAI 金鑰直連不適用此路徑）：主動觸發時依任務需要上傳輸入音訊、參考人聲（限本人或取得明確同意之素材）、MIDI、歌詞與參數，先於台灣 Google Cloud Storage 暫存，再交美國伊利諾州 RunPod GPU 主機處理，並於工作結束後刪除；台灣區暫存刪除失敗具自動重試與約 1 天清理規則，產生結果約 7 天後自動清理。詳見{' '}
                  <a className="gx-more-inline" href={pathFor(lang, 'privacy')}>
                    Gigra 隱私權政策
                  </a>
                  。
                </>
              )}
            </li>
          </ul>
          <p className="gx-boundary-note">
            {en
              ? 'Stem separation notice: held in private testing only, not promised for commercial release, and will be removed before 0.6.0 unless a clean commercial license source is secured.'
              : '分軌功能說明：僅為私測保留項目，不列為商業版保證賣點，若未取得乾淨商業授權來源將於 0.6.0 前移除。'}
          </p>
        </div>

        <div className="gx-tonelab" id="tonelab">
          <h3>
            {en
              ? 'ToneLab: modular AI tone engine (Tech Preview in development)'
              : 'ToneLab：可拆分 AI 音色引擎（Tech Preview 開發中）'}
          </h3>
          <p>
            {en
              ? 'An audio ecosystem engine under internal R&D that recognizes gear types from text descriptions, reference audio, or gear photos and opens the corresponding signal blocks. Not commercially released and pending human blind listening review.'
              : '研發中的音訊生態延伸引擎，透過文字描述、音訊片段或器材照片辨識器材種類並開啟對應音色單元。目前僅為技術預覽階段，尚未商轉亦尚未完成真人盲聽驗證。'}
          </p>
        </div>
      </div>
    </section>
  );
}

function Requirements({ lang }) {
  const en = lang === 'en';
  const rows = [
    [
      en ? 'Platform' : '支援平台',
      en
        ? 'Apple silicon Mac, macOS 15 or later only (Intel Macs and Windows not supported)'
        : '僅支援 Apple silicon Mac、macOS 15 以上（不支援 Intel Mac 或 Windows）',
    ],
    [
      en ? 'Trial and devices' : '試用與裝置',
      en
        ? '30-day trial (including 7-day offline trial) · up to 3 Macs per license'
        : '30 天試用（其中支援 7 天離線試用）· 單份授權可用於 3 台 Mac',
    ],
    [
      en ? 'Offline license grace' : '授權離線寬限',
      en ? '90-day offline license grace period' : '90 天授權離線寬限',
    ],
    [
      en ? 'Internet' : '網路需求',
      en
        ? 'Not required for local DAW work; required only for your AI API key or cloud AI'
        : '本機錄音編曲完全離線；僅使用自有 AI 金鑰或雲端 AI 時需連線',
    ],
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
            ? 'Windows and Linux versions are long-term plans with no release date set.'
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
              <p className={`gx-step-role ${i === 2 ? 'gx-ai-text' : ''}`}>
                {i === 2 ? 'AI' : en ? 'You' : '你'}
              </p>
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

function Cta({ lang, waitlistHref }) {
  const en = lang === 'en';
  return (
    <section className="gx-section gx-cta">
      <div className="gx-container gx-split">
        <div>
          <h2>{en ? 'Built for musicians who keep final say.' : '讓 AI 協助起稿，由你掌握最終版本。'}</h2>
          <p>
            {en
              ? 'Paid early access is previewed for March 2027 at NT$2,490 founder price (regular US$99.99 / NT$3,490 one-time, free 1.x updates). Currently in 0.4 private testing.'
              : '付費搶先體驗預告 2027 年 3 月開放，創始價 NT$2,490（正式買斷 NT$3,490 / US$99.99，1.x 更新免費）。目前為 0.4 私測階段，尚未開放收單。'}
          </p>
        </div>
        <a className="gx-button" href={waitlistHref || pathFor(lang, 'waitlist')}>
          {en ? 'Join waitlist' : '加入候補名單'}
          <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function Home({ lang, waitlistHref }) {
  const en = lang === 'en';

  return (
    <>
      <ParallaxStage
        className="gx-parallax-hero"
        sceneSrc="/assets/parallax/gigra-s1-scene.webp"
        midSrc="/assets/parallax/gigra-s1-mid.webp"
        nearSrc="/assets/parallax/gigra-s1-near.webp"
        mobileSrc="/assets/parallax/gigra-s1-mobile.webp"
        coverTitle="Gigra"
        coverTitleClassName="gx-cover-wrap"
      >
        <div className="gx-container gx-hero-in">
          <div className="gx-hero-pocket">
            <h1>
              {en ? (
                'Native Mac DAW with human-led AI.'
              ) : (
                <>
                  <span className="h1-clause">AI 與人類協作的</span>{' '}
                  <span className="h1-clause">Mac 原生 DAW</span>
                </>
              )}
            </h1>
            <p className="gx-lead">
              {en
                ? 'One-time purchase with local-first projects for Apple silicon Macs. Optional cloud AI always lands on a muted candidate track so you keep final say.'
                : '為 Apple silicon 打造的買斷制數位音訊工作站，工程檔留在本機。選配雲端 AI 結果一律放入靜音候選軌，把創作主導權留在你手上。'}
            </p>
            <div className="gx-actions">
              <a
                className="gx-button gx-button--mint"
                href={waitlistHref || pathFor(lang, 'waitlist')}
                data-qa-primary-cta="true"
              >
                {en ? 'Join waitlist' : '加入候補名單'}
                <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </ParallaxStage>

      <section className="gx-section gx-capture-section" id="workspace-capture">
        <div className="gx-container">
          <h2>
            {en
              ? 'Actual native workspace capture (0.4.0 build 690)'
              : '原生介面實機截圖（0.4.0 build 690）'}
          </h2>
          <p className="gx-lead">
            {en
              ? 'Captured directly from the notarized macOS build: multitrack arrangement, muted AI candidate track, take lane, and piano roll in a single window.'
              : '直接取自 Apple 公證版實機畫面：多軌編曲、靜音 AI 候選軌、版本軌與鋼琴捲簾整合於同一個原生工作視窗。'}
          </p>
          <HeroShot lang={lang} />
        </div>
      </section>

      <DemosSection lang={lang} />
      <StatusGrid lang={lang} />
      <Light lang={lang} />
      <PrivacyBoundary lang={lang} />

      <section className="gx-section gx-muted-bg">
        <div className="gx-container gx-split">
          <div>
            <h2>{labels[lang][2]}</h2>
            <p className="gx-lead">
              {en
                ? 'Start from what you hear on the timeline. Free with your own AI API key and zero Gigra credits.'
                : '從你聽見的問題出發，使用自有 AI API 金鑰協作，不扣 Gigra 點數。'}
            </p>
            <Steps lang={lang} />
            <p className="gx-ai-text">
              {en
                ? 'Every proposal waits for your approval before touching the song.'
                : '每一項提案都須經你確認才會生效。'}
            </p>
          </div>
          <Shot crop="ai" lang={lang} />
        </div>
      </section>

      <Cta lang={lang} waitlistHref={waitlistHref} />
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

function Features({ lang, waitlistHref }) {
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
            ['light', en ? 'Native core' : '原生架構'],
            ...groups.map(([name, id]) => [id, name]),
            ['cloud', en ? 'Cloud AI' : '雲端 AI'],
            ['requirements', en ? 'Requirements' : '系統需求'],
          ].map(([id, name]) => (
            <a key={id} href={`#${id}`}>
              {name}
            </a>
          ))}
        </nav>
        <a className="gx-highlight gx-split" href={pathFor(lang, 'features/ai')}>
          <div>
            <h2>{labels[lang][2]}</h2>
            <p>
              {en
                ? 'Listen, describe, get a proposal, choose and compare. Free, using no Gigra credits.'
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
                <GroupIcon size={24} aria-hidden="true" />
                <h2 className="gx-group-heading">{title}</h2>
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
              <div className="gx-rule-col" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <p className="gx-cloud-summary">
            {en
              ? 'Cloud AI is currently in 0.4 private testing. Before every job Gigra shows the maximum credit cost and starts only after you confirm; failed jobs refund automatically. Generated audio lands on a muted candidate track.'
              : '雲端 AI 目前處於 0.4 封閉私測階段。每次執行前均先顯示點數上限並經你確認才開始，失敗自動退點，結果以靜音候選軌放入時間軸供你試聽。'}
          </p>
          <a className="gx-more" href={pathFor(lang, 'pricing')}>
            {en ? 'View pricing and credit overview' : '查看價格與點數規劃'} →
          </a>
        </div>
      </section>

      <PrivacyBoundary lang={lang} />
      <Requirements lang={lang} />
      <Cta lang={lang} waitlistHref={waitlistHref} />
    </>
  );
}

function Ai({ lang, waitlistHref }) {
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
            ? 'Free collaboration flow using no Gigra credits. Your Anthropic or OpenAI provider bills API usage directly.'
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
      <Cta lang={lang} waitlistHref={waitlistHref} />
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

function Pricing({ lang, waitlistHref }) {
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
            ? 'One-time US$99.99 (NT$3,490) with free 1.x updates, 30-day trial (7-day offline), 3 Macs, and 90-day offline license grace. Founder price NT$2,490 previewed for March 2027.'
            : 'Gigra 正式買斷 NT$3,490（US$99.99），1.x 更新免費、30 天試用（含 7 天離線試用）、3 台 Mac、90 天授權離線寬限；2027 年 3 月搶先體驗預告創始價 NT$2,490。'
        }
      />
      <div className="gx-container gx-pricing-grid">
        <div className="gx-rule-block">
          <h2>{en ? 'DAW Perpetual License' : 'DAW 買斷授權'}</h2>
          <p className="gx-price num">{en ? 'US$99.99' : 'NT$3,490'}</p>
          <p>
            {en
              ? 'Paid early access founder price previewed at NT$2,490 (March 2027). Currently in 0.4 private testing and not accepting orders yet.'
              : '2027 年 3 月付費搶先體驗預告創始價 NT$2,490。目前處於 0.4 封閉私測階段，尚未開放收單或預購。'}
          </p>
          <ul className="gx-checks">
            {[
              en ? 'All local DAW features and Audio Unit support' : '包含完整本機 DAW 功能與 Audio Unit 外掛支援',
              en ? 'Free 1.x updates; upgrade pricing for 2.0' : '1.x 版更新免費，2.0 另提供升級方案',
              en ? '30-day free trial (including 7-day offline trial)' : '30 天試用（其中支援 7 天離線試用）',
              en ? 'Up to 3 Macs per license · 90-day offline license grace' : '單份授權可用於 3 台 Mac · 90 天授權離線寬限',
              en ? 'Sparkle checks for updates and asks before installing' : 'Sparkle 檢查更新，先詢問不自動強迫安裝',
            ].map((text) => (
              <li key={text}>
                <Check size={18} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
          <a className="gx-button gx-button--mint" href={waitlistHref || pathFor(lang, 'waitlist')}>
            {en ? 'Join waitlist' : '加入候補名單'}
          </a>
        </div>

        <div className="gx-rule-block">
          <h2>{en ? 'Cloud AI Credits (Planned)' : '雲端 AI 點數（規劃中）'}</h2>
          <div className="gx-table-wrap" role="region" aria-label={en ? 'Credit plans' : '點數規劃'} tabIndex="0">
            <table>
              <caption>
                {en
                  ? 'Not on sale yet. Planned to be processed via Polar (Merchant of Record); exact tax by buyer region and credit counts will be shown at checkout before launch.'
                  : '目前尚未公開販售。規劃由登錄商 Polar 依買方地區計稅代收，實際稅額與各包點數明細將於公開販售前於結帳頁公告。'}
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
                    <td className="num">{price}</td>
                    <td>{validity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="gx-fine gx-table-note">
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
                  {(en ? ['Capability', 'DAW license', 'Cloud credits'] : ['功能項目', 'DAW 買斷授權', '雲端 AI 點數']).map(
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
                    en ? 'SoulX (vocal.sing, vocal.retake) and ACE (song.generate)' : 'SoulX（vocal.sing、vocal.retake）與 ACE（song.generate）',
                    en ? '0.4 private testing' : '0.4 封閉私測中',
                    en ? 'Account and credits once launched' : '公開開放後登入帳號並依上限扣點',
                  ],
                  [
                    en ? '1.x updates and 90-day offline license grace' : '1.x 版更新與 90 天授權離線寬限',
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
      <Cta lang={lang} waitlistHref={waitlistHref} />
    </>
  );
}

// Waitlist page: strictly ZERO parallax, clean high-contrast gemini-frontend-design alignment.
function Waitlist({ lang }) {
  const en = lang === 'en';
  return (
    <>
      <section className="gx-waitlist-hero">
        <div className="gx-container gx-waitlist-grid">
          <div className="gx-waitlist-main">
            <h1>{en ? 'Join the Gigra waitlist' : '加入 Gigra 候補名單'}</h1>
            <p className="gx-lead">
              {en
                ? 'Native Apple silicon Mac DAW with human-led AI. Paid early access is previewed for March 2027 at NT$2,490 founder price (regular US$99.99 / NT$3,490).'
                : 'AI 與人類協作的 Mac 原生買斷制 DAW。預告 2027 年 3 月開放付費搶先體驗，創始價 NT$2,490（正式買斷 NT$3,490）。'}
            </p>
            <WaitlistForm lang={lang} />
          </div>

          <aside className="gx-waitlist-summary" aria-label={en ? 'Release summary' : '版本與規格摘要'}>
            <h2>{en ? 'At a glance' : '版本與規格摘要'}</h2>
            <dl className="gx-feature-list">
              {[
                [
                  en ? 'Status' : '目前階段',
                  en ? '0.4.0 private testing (not on public sale yet)' : '0.4.0 封閉私測中（尚未開放收單或預購）',
                ],
                [
                  en ? 'License preview' : '買斷預告',
                  en ? 'NT$2,490 founder price · US$99.99 / NT$3,490 regular' : '創始價 NT$2,490 · 正式買斷 NT$3,490 / US$99.99',
                ],
                [
                  en ? 'Trial and devices' : '試用與裝置',
                  en ? '30-day trial (7-day offline) · 3 Macs · 90-day offline license grace' : '30 天試用（含 7 天離線試用）· 3 台 Mac · 90 天授權離線寬限',
                ],
                [
                  en ? 'Platform' : '系統需求',
                  en ? 'Apple silicon Mac, macOS 15+ only' : '僅支援 Apple silicon Mac、macOS 15 以上',
                ],
              ].map(([title, text]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className="gx-section gx-muted-bg">
        <div className="gx-container">
          <h2>{en ? 'Downloads and documentation' : '下載與文件入口'}</h2>
          <div className="gx-grid gx-three">
            <div className="gx-rule-col">
              <h3>{en ? 'Download Gigra' : '下載 Gigra'}</h3>
              <p>
                {en
                  ? 'Signed Apple silicon macOS installer and Polar licensing will be published when paid early access opens in March 2027.'
                  : '付費搶先體驗預計 2027 年 3 月開放後提供 Apple silicon macOS 安裝檔與 30 天試用。'}
              </p>
              <button className="gx-button gx-secondary" type="button" disabled>
                {en ? 'Opens March 2027' : '預告 2027-03 開放'}
              </button>
            </div>
            <div className="gx-rule-col">
              <h3>{labels[lang][5]}</h3>
              <p>{en ? 'Track 0.4.0 private testing and 0.2.0 changes.' : '檢視 0.4.0 私測狀態與 0.2.0 變更紀錄。'}</p>
              <a className="gx-more" href={pathFor(lang, 'release-notes')}>
                {en ? 'Read notes' : '閱讀紀錄'} <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="gx-rule-col">
              <h3>{labels[lang][6]}</h3>
              <p>{en ? 'Five-step AI workflow and gigra-mcp setup.' : '五步驟 AI 協作與 gigra-mcp 設定。'}</p>
              <a className="gx-more" href={pathFor(lang, 'manual')}>
                {en ? 'Read manual' : '閱讀手冊'} <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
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
    ['版本紀錄與對照', '記錄每次修改歷程，方便在時間軸檢視調整方向與前後差異。'],
    ['MCP 提案，由你接受', '自己的 AI 客戶端可以讀取工程，提出混音、MIDI、編排或歌詞修改。連線預設關閉，每次需核准，作品修改要在 App 接受。'],
    ['用樂譜編輯 MIDI', '新增樂譜分頁，支援譜號、顯示量化、雙聲部與歌詞，可匯出 PDF、列印或匯出 MusicXML 4.0。'],
    ['片段格與場景啟動', '音訊與 MIDI 片段可依拍或小節啟動，也能將演出錄成可復原的時間軸區段。'],
    ['巨集與多區域取樣器', '每軌最多八顆巨集控制多個參數。取樣器加入鍵盤與力度分層、輪替群組與放鍵音色。'],
    ['鍵盤、VoiceOver 與控制台', '補上編曲區與鋼琴捲簾的輔助使用動作、焦點導覽與狀態通知，新增 MCU 控制台配對與回饋。'],
  ],
  en: [
    ['Discuss the song in context', 'Drop listening notes during playback and open a collaboration bubble on the timeline. Collaboration, proposals, notes and inspector share the right panel.'],
    ['Track and review your edits', 'Keep clear history across manual and AI-assisted revisions so you can audit changes on the timeline.'],
    ['MCP proposals, accepted by you', 'Your AI client can read the project and propose mix, MIDI, arrangement or lyric edits. Connections are off by default and require approval in the app.'],
    ['Edit MIDI as a score', 'A score tab adds clefs, display quantization, two voices and lyrics, with PDF export, printing and MusicXML 4.0 export.'],
    ['Launch clips and scenes', 'Trigger audio and MIDI clips on beats or bars and record performances into undoable timeline regions.'],
    ['Macros and multi-zone sampling', 'Up to eight macros per track control multiple parameters. The sampler adds key/velocity layers, round-robin groups and release samples.'],
    ['Keyboard, VoiceOver and control surfaces', 'Added accessibility actions, focus navigation and status announcements, plus MCU control-surface pairing and feedback.'],
  ],
};

function Releases({ lang, waitlistHref }) {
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
            <h2>0.4.0 Private Preview</h2>
            <span className="gx-release-meta">{en ? 'In private testing' : '封閉私測中'}</span>
          </div>
          <p>
            {en
              ? 'Active private-testing branch (build 690) validating SoulX (vocal.sing, vocal.retake) and ACE (song.generate) cloud workflows on RunPod US-IL-1, Sign in with Apple baseline, Sparkle updates, and gigra-mcp naming.'
              : '現行封閉私測分支（build 690），驗證 RunPod（US-IL-1）雲端 SoulX（vocal.sing、vocal.retake）與 ACE（song.generate）流程、Apple 帳號登入保底、Sparkle 更新軌道與 gigra-mcp 正式命名。'}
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
      <Cta lang={lang} waitlistHref={waitlistHref} />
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
                ? 'Public downloads are previewed to open with paid early access in March 2027 (30-day trial included).'
                : '公開下載預告於 2027 年 3 月付費搶先體驗開放時提供（含 30 天試用）。'}
            </p>
            <ol>
              {(en
                ? [
                    'Open Gigra on an Apple silicon Mac (macOS 15+) and create or open a project.',
                    'Select your audio input and output device in Preferences before recording.',
                    'Record audio, import clips or add MIDI tracks and arrange on the timeline.',
                    'Save locally, audit your revisions, and export audio or MIDI.',
                  ]
                : [
                    '於 Apple silicon Mac（macOS 15 以上）開啟 Gigra，建立新工程或開啟既有工程。',
                    '錄音前於偏好設定選擇音訊輸入與輸出裝置。',
                    '錄音、匯入素材或新增 MIDI 樂器軌，在時間軸編排歌曲。',
                    '儲存於本機，確認修改版本後匯出音訊或 MIDI。',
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
            {section.providers && (
              <ul>
                {section.providers.map(([name, url, description]) => (
                  <li key={name}><a href={url}>{name}</a> · {description}</li>
                ))}
              </ul>
            )}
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

export default function Gigra({ lang = 'zh-TW', page = '', actionToken }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const menuRef = useRef(null);
  const en = lang === 'en';
  const titles = labels[lang];
  const { legalEntity, footerEndorsement } = ecosystem;
  const year = new Date().getFullYear();
  const isHome = page === '';

  useEffect(() => {
    if (isWaitlistAction(page)) {
      setClientSearch('');
      return;
    }
    const sanitized = extractUtmSearch(window.location.search);
    if (sanitized) {
      sessionUtmSearch = sanitized;
    }
    setClientSearch(sessionUtmSearch);
  }, [lang, page]);

  const waitlistHref = isWaitlistAction(page)
    ? pathFor(lang, 'waitlist')
    : waitlistPathWithUtm(lang, clientSearch);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    'waitlist/confirm': (props) => <WaitlistAction {...props} action="confirm" token={actionToken} />,
    'waitlist/unsubscribe': (props) => <WaitlistAction {...props} action="unsubscribe" token={actionToken} />,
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
      <header className={`gx-nav${isHome ? ' gx-nav--over-hero' : ''}${scrolled ? ' is-scrolled' : ''}`}>
        <div className="gx-container gx-nav-inner">
          <a
            className="gx-brand"
            href={pathFor(lang)}
            aria-current={page === '' ? 'page' : undefined}
            onClick={closeMenu}
          >
            <img src={appIcons.svg} width="38" height="38" alt="" />
            <span>Gigra</span>
          </a>

          <nav
            id="gigra-navigation"
            className={`gx-navigation ${menu ? 'is-open' : ''}`}
            aria-label={en ? 'Main navigation' : '主選單'}
          >
            <a href={`${pathFor(lang)}#demos`} onClick={closeMenu}>
              {en ? 'Demos' : '實錄試聽'}
            </a>
            <a href={`${pathFor(lang)}#status`} onClick={closeMenu}>
              {en ? 'Progress' : '目前進度'}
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
            href={pathFor(en ? 'zh-TW' : 'en', page) + (actionToken ? `#token=${encodeURIComponent(actionToken)}` : '')}
            lang={en ? 'zh-TW' : 'en'}
            hrefLang={en ? 'zh-TW' : 'en'}
            onClick={closeMenu}
          >
            {en ? '繁中' : 'EN'}
          </a>
          <a
            className="gx-button gx-nav-cta"
            href={waitlistHref}
            aria-current={page === 'waitlist' ? 'page' : undefined}
            onClick={closeMenu}
          >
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
          <View lang={lang} waitlistHref={waitlistHref} />
        ) : (
          <>
            <PageHeading lang={lang} title={en ? 'Page not found' : '找不到頁面'} />
            <div className="gx-container gx-not-found">
              <a className="gx-button gx-button--mint" href={pathFor(lang)}>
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
                <img src={appIcons.svg} width="38" height="38" alt="" loading="lazy" />
                Gigra
              </a>
              <p>
                {en ? footerEndorsement.subsiteEn : footerEndorsement.subsiteZh}
                <br />
                <span className="num">
                  {en
                    ? `Tax ID ${legalEntity.taxId} · ${legalEntity.addressEn}`
                    : `統一編號 ${legalEntity.taxId} · ${legalEntity.addressZh}`}
                </span>
              </p>
              <a className="gx-footer-parent" href={en ? '/en/' : '/'}>
                {legalEntity.nameEn}
              </a>
            </div>

            <nav aria-label={en ? 'Product pages' : '產品頁面'}>
              <h2>{en ? 'Product' : '產品'}</h2>
              {[0, 1, 2, 3, 4].map((index) => (
                <a
                  key={index}
                  href={pages[index] === 'waitlist' ? waitlistHref : pathFor(lang, pages[index])}
                >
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
              <h2>{en ? 'Contact and Legal' : '聯絡與法律條款'}</h2>
              <a href={`mailto:${legalEntity.legalEmail}`}>{legalEntity.legalEmail}</a>
              <a href={pathFor(lang, 'privacy')}>{titles[7]}</a>
              <a href={pathFor(lang, 'terms')}>{titles[8]}</a>
              <a href={pathFor(lang, 'refund')}>{titles[9]}</a>
              <p className="gx-fine">
                {en
                  ? 'Private testing phase: not charging publicly yet. Full sale and refund rules will be published before March 2027.'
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
