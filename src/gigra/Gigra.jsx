import { useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowRight, Check, Music2, SlidersHorizontal, AudioLines } from 'lucide-react';
import content from './content.json';
import preview from './app-preview.html?raw';
import { faqFor, labels, pages, pathFor } from './data';
import './gigra.css';

function Shot({ crop = 'full', lang }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const crops = { full: [0, 0, 1440, 900], timeline: [220, 70, 910, 700], ai: [410, 395, 400, 240], thread: [1136, 52, 304, 600], version: [0, 812, 1136, 64] };
  const [x, y, w, h] = crops[crop];
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <figure className={`gx-shot gx-shot-${crop}`}>
    <div ref={ref} role="img" aria-label={lang === 'en' ? 'Approved Gigra interface: tracks, timeline, version lane and AI collaboration' : 'Gigra 核准介面：音軌、時間軸、版本軌與 AI 協作'} style={{ aspectRatio: `${w}/${h}` }}>
      <div className="gx-shot-canvas" inert aria-hidden="true" style={{ transform: `scale(${(width || w) / w})`, left: -x * (width || w) / w, top: -y * (width || w) / w }} dangerouslySetInnerHTML={{ __html: preview }} />
    </div>
    <figcaption>{lang === 'en' ? 'Approved interface preview · Chinese UI' : '核准介面預覽'}</figcaption>
  </figure>;
}

function Light({ lang }) {
  const en = lang === 'en';
  return <section className="gx-section gx-light" id="light"><div className="gx-container">
    <h2>{en ? '64 tracks. About 270 MB.' : '64 軌的工程，記憶體峰值約 270 MB'}</h2>
    <p className="gx-lead">{en ? 'Tracks play pre-rendered audio. Only the track you are editing loads its plug-ins.' : '每一軌平常播放已經算好的聲音，只有你正在改的那一軌才載入外掛。'}</p>
    <div className="gx-grid gx-two">
      <div className="gx-panel"><h3>{en ? 'Peak memory' : '記憶體峰值'}</h3><p className="gx-number">270 <small>MB</small></p>
        <div className="gx-memory" aria-hidden="true"><span /></div><div className="gx-ticks" aria-hidden="true"><span>0</span><span>4 GB</span><span>8 GB</span><span>12 GB</span><span>16 GB</span></div>
        <p className="gx-fine">{en ? '64 tracks × 200 regions each. Measured 2026-12-03 in a 1440 × 900 window. Scale: a 16 GB Mac.' : '64 軌 × 每軌 200 個區段。2026-12-03 在 1440×900 視窗實測。刻度為 16 GB 記憶體的 Mac。'}</p>
      </div>
      <div className="gx-panel"><h3>{en ? 'Frame budget' : '畫面更新預算'}</h3><p className="gx-number">16 <small>ms</small></p>
        <div className="gx-frames" aria-hidden="true">{[45, 58, 49, 63, 51, 67, 53, 42, 59, 52, 65, 47, 58, 50, 61, 46, 55, 48, 63, 51].map((height, i) => <i key={i} style={{ height: `${height}%` }} />)}</div>
        <p className="gx-fine">{en ? 'Timeline, 200-track mixer and piano roll. Development-build measurements within a 16 ms frame budget. Chart is illustrative, not per-frame data.' : '時間軸、200 軌混音台與鋼琴捲簾，以每幀 16 ms 為預算。開發版本實測；圖為示意，非逐幀數據。'}</p>
      </div>
    </div>
    <div className="gx-split gx-explain"><div><h3>{en ? 'Why it stays light' : '為什麼這麼輕'}</h3><p>{en ? 'Keep listening to the whole song while working on one track.' : '一邊改這一軌，一邊聽完整首。'}</p></div><div className="gx-track-stack">{[0, 1, 2, 3].map(i => <div key={i} className={i === 2 ? 'is-editing' : ''}><AudioLines size={19} aria-hidden="true" />{i === 2 ? (en ? 'Editing this track · plug-ins loaded' : '正在改的這一軌 · 載入外掛') : (en ? 'Playing pre-rendered audio' : '播放已經算好的聲音')}</div>)}</div></div>
  </div></section>;
}

function Requirements({ lang }) {
  const en = lang === 'en';
  return <section className="gx-section" id="requirements"><div className="gx-container"><h2>{en ? 'System requirements' : '系統需求'}</h2><dl className="gx-specs">
    {[[en ? 'Operating system' : '作業系統', en ? 'macOS 15 or later' : 'macOS 15 或更新版本'], [en ? 'Processor' : '處理器', en ? 'TBC' : '待確認'], [en ? 'Memory' : '記憶體', en ? '16 GB recommended (TBC)' : '建議 16 GB（待確認）'], [en ? 'Internet' : '網路', en ? 'Required for cloud AI and online AI providers' : '雲端 AI 與線上 AI 服務需要網路連線']].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
  </dl><p>{en ? 'Windows and Linux versions are planned. No date is set.' : 'Windows 與 Linux 版在規劃中，尚未排定時程。'}</p></div></section>;
}

function Steps({ lang, full = false }) {
  const en = lang === 'en';
  const steps = content[lang].flow;
  if (!full) return <ol className="gx-step-links">{steps.map(([title], i) => <li key={title}><a href={`${pathFor(lang, 'features/ai')}#step-${i + 1}`}><span className={i === 2 ? 'gx-ai' : ''}>{i === 2 ? 'AI' : (en ? 'You' : '你')}</span>{title}</a></li>)}</ol>;
  return <>{steps.map(([title, text], i) => <section key={title} className="gx-section" id={`step-${i + 1}`}><div className="gx-container gx-split"><div><span className={`gx-step-no ${i === 2 ? 'gx-ai-text' : ''}`}>{String(i + 1).padStart(2, '0')} · {i === 2 ? 'AI' : (en ? 'You' : '你')}</span><h2>{title}</h2><p className="gx-lead">{text}</p>{i === 4 && <p>{content[lang].intro[1]}</p>}</div><Shot lang={lang} crop={['timeline', 'ai', 'thread', 'ai', 'version'][i]} /></div></section>)}</>;
}

function Cta({ lang }) {
  const en = lang === 'en';
  return <section className="gx-section gx-cta"><div className="gx-container gx-split"><div><h2>{en ? 'Your next song starts here.' : '下一首歌，從這裡開始。'}</h2><p>{en ? 'Gigra is coming soon. US$99.99 once, with free 1.x updates.' : 'Gigra 即將推出。買斷 NT$3,490，1.x 版更新免費。'}</p></div><a className="gx-button" href={pathFor(lang, 'waitlist')}>{en ? 'View waitlist' : '查看候補名單'}<ArrowRight size={17} aria-hidden="true" /></a></div></section>;
}

function Home({ lang }) {
  const en = lang === 'en';
  return <><section className="gx-hero"><div className="gx-container"><div className="gx-hero-grid"><div><span className="gx-badge">{en ? 'Coming soon · macOS 15+' : '即將推出 · macOS 15 以上'}</span><h1>{en ? <>Write, record and arrange on your Mac.<br /><em>AI</em> helps you fix what sounds off.</> : <>在 Mac 上寫歌、錄音、編曲，<br /><em>AI</em> 幫你改到對為止</>}</h1><p className="gx-lead">{en ? "Gigra is a music production app for macOS. You listen and say what's off. The AI suggests a change. You pick one and compare it right away." : 'Gigra（吉格拉）是一套 macOS 錄音編曲軟體。你聽，說哪裡不對，AI 提出改法，你選，馬上對照聽。'}</p><div className="gx-actions"><a className="gx-button" href={pathFor(lang, 'waitlist')}>{en ? 'Join the waitlist' : '加入候補名單'}<span>{en ? 'Soon' : '即將推出'}</span></a><a className="gx-button gx-secondary" href={pathFor(lang, 'pricing')}>{en ? 'See pricing' : '看價格'}</a></div></div>
    <dl className="gx-hero-stats">{[[en ? 'Peak memory · 64 × 200 project' : '64 × 200 工程的記憶體峰值', '≈ 270 MB'], [en ? 'Timeline, mixer and piano roll' : '時間軸、混音台、鋼琴捲簾', en ? '16 ms budget' : '每幀 16 ms 預算'], [en ? 'One-time purchase. No subscription.' : '買斷，一次購買，不用訂閱', en ? 'US$99.99' : 'NT$3,490']].map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl></div><Shot lang={lang} /></div></section>
    <section className="gx-section"><div className="gx-container"><h2 className="gx-definition">{content[lang].intro[0].split(en ? ' It covers' : '它有')[0]}</h2><p className="gx-lead">{en ? 'Recording, MIDI, mixing and plug-ins, with AI lyric writing, vocals and arrangement on the same timeline.' : '錄音、MIDI、混音、外掛，加上 AI 作詞、AI 歌手和 AI 編曲，都接在同一條時間軸上。'}</p><div className="gx-grid gx-three">{[[en ? 'Working on a song with AI' : '人和 AI 一起改歌', en ? 'Leave a listening note. Get a suggestion. Nothing changes until you accept.' : '聽到不對就按 M 留記號，說出問題。AI 的修改要你接受才會生效。', 'features/ai', 'ai'], [en ? 'A full recording workflow' : '完整的錄音編曲功能', en ? 'Multitrack recording, piano roll, buses, effects, automation and Audio Unit plug-ins.' : '多軌錄音、鋼琴捲簾、匯流排與內建效果、五種自動化模式與 Audio Unit 外掛。', 'features', 'timeline'], [en ? 'Keep every version' : '每一次修改都留版本', content[lang].intro[1], 'features/ai', 'version']].map(([title, text, page, crop]) => <a className="gx-panel gx-feature-card" href={pathFor(lang, page)} key={title}><Shot crop={crop} lang={lang} /><h3>{title}</h3><p>{text}</p><span className="gx-more">{en ? 'Learn more' : '了解更多'} <ArrowRight size={16} aria-hidden="true" /></span></a>)}</div></div></section>
    <Light lang={lang} /><section className="gx-section"><div className="gx-container gx-split"><div><h2>{labels[lang][2]}</h2><p className="gx-lead">{en ? 'When something sounds off, start with what you hear.' : '哪裡怪怪的，就從你聽到的問題開始。'}</p><Steps lang={lang} /><p className="gx-ai-text">{en ? 'Free collaboration. No Gigra credits.' : '協作功能免費，不扣 Gigra 點數。'}</p></div><Shot crop="ai" lang={lang} /></div></section>
    <section className="gx-section gx-muted-bg"><div className="gx-container"><h2>{labels[lang][3]}</h2><div className="gx-grid gx-three"><div className="gx-panel"><h3>{en ? 'DAW license' : 'DAW 買斷'}</h3><p className="gx-price">{en ? 'US$99.99' : 'NT$3,490'}</p><p>{en ? 'All DAW features. Free 1.x updates.' : '包含 DAW 全部功能，1.x 版更新免費。'}</p></div><div className="gx-panel"><h3>{en ? 'Optional cloud AI' : '選用雲端 AI 點數'}</h3><p className="gx-price">NT$150<small> {en ? 'from' : '起'}</small></p><p>{en ? 'For AI vocals, song sketches and partial redo.' : '用於 AI 歌手、做成歌與局部重做。'}</p></div><div className="gx-actions gx-vertical"><a className="gx-button" href={pathFor(lang, 'pricing')}>{en ? 'Plans and FAQ' : '看方案與常見問題'}</a><a className="gx-button gx-secondary" href={pathFor(lang, 'manual')}>{labels[lang][6]}</a></div></div></div></section></>;
}

function Features({ lang }) {
  const en = lang === 'en';
  const groups = [[en ? 'Recording and arranging' : '錄音與編排', 'recording', [0, 1, 2], 'music'], [en ? 'Mixing and sound' : '混音與聲音', 'mixing', [3, 4, 5, 6], 'sliders'], [en ? 'Video and export' : '影片配樂與匯出', 'export', [7, 8], 'audio'], [en ? 'AI assistance' : 'AI 輔助', 'assist', [9, 10], 'audio']];
  const icons = { music: Music2, sliders: SlidersHorizontal, audio: AudioLines };
  return <><PageHeading lang={lang} title={en ? 'A full DAW, with AI to work on your song.' : '完整的 DAW，加上一起改歌的 AI'} text={content[lang].intro[0]} /><div className="gx-container"><nav className="gx-anchor-nav" aria-label={en ? 'Feature sections' : '功能章節'}>{[['light', en ? 'Lightweight' : '輕量'], ...groups.map(([name, id]) => [id, name]), ['cloud', en ? 'Cloud AI' : '雲端 AI'], ['requirements', en ? 'Requirements' : '系統需求']].map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}</nav><a className="gx-panel gx-highlight gx-split" href={pathFor(lang, 'features/ai')}><div><h2>{labels[lang][2]}</h2><p>{en ? 'Listen, describe, get a suggestion, choose and compare. Free, with no Gigra credits.' : '聽、說、AI 提出改法、你選、對照聽。免費，不扣 Gigra 點數。'}</p><span className="gx-more">{en ? 'See all five steps' : '看完整五步驟'} <ArrowRight size={17} aria-hidden="true" /></span></div><Shot lang={lang} crop="ai" /></a></div>
    <Light lang={lang} />{groups.map(([title, id, indexes, iconKey], group) => { const GroupIcon = icons[iconKey]; return <section className="gx-section" id={id} key={id}><div className={`gx-container ${group < 2 ? 'gx-split' : ''}`}><div><GroupIcon size={28} aria-hidden="true" /><h2>{title}</h2><dl className="gx-feature-list">{indexes.map(index => { const [name, text] = content[lang].features[index]; return <div key={name}><dt>{name}</dt><dd>{text}{index === 9 && <p className="gx-ai-text">{en ? 'No Gigra credits. Your AI provider may charge separately.' : '不扣 Gigra 點數；你使用的 AI 服務可能另行收費。'}</p>}{index === 10 && <a href={`${pathFor(lang, 'manual')}#mcp`}>{en ? 'MCP setup' : 'MCP 連線設定'} →</a>}</dd></div>; })}</dl></div>{group < 2 && <Shot lang={lang} crop={group === 0 ? 'timeline' : 'full'} />}</div></section>; })}
    <section className="gx-section gx-muted-bg" id="cloud"><div className="gx-container"><h2>{en ? 'Cloud AI services' : '雲端 AI 服務'}</h2><div className="gx-grid gx-two">{content[lang].cloud.map(([title, text]) => <div className="gx-panel" key={title}><h3>{title}</h3><p>{text.replace(/^[：:] ?/, '')}</p></div>)}</div><p>{en ? 'Cloud generation needs an account and credits. You see the maximum cost and confirm before each job. Generated audio arrives as a new version labelled AI-generated.' : '雲端生成需要登入帳號並使用點數。每次執行前先顯示最高點數，由你確認才開始。AI 音訊以新版本放入時間軸，並標示為 AI 生成。'}</p><a className="gx-more" href={pathFor(lang, 'pricing')}>{en ? 'View credit plans' : '查看點數方案'} →</a></div></section><Requirements lang={lang} /><Cta lang={lang} /></>;
}

function PageHeading({ lang, title, text }) {
  return <section className="gx-page-heading"><div className="gx-container"><nav className="gx-breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : '麵包屑'}><a href={pathFor(lang)}>{labels[lang][0]}</a><span aria-hidden="true"> / </span><span>{title}</span></nav><h1>{title}</h1>{text && <p className="gx-lead">{text}</p>}</div></section>;
}

function Ai({ lang }) {
  const en = lang === 'en';
  return <><PageHeading lang={lang} title={labels[lang][2]} text={en ? "The slow part of writing is when something sounds off and you can't say how to fix it. Gigra splits that moment into five steps." : '寫歌最花時間的地方，通常是「哪裡怪怪的，但說不出要怎麼改」。Gigra 把這一步拆成五個動作。'} /><div className="gx-container"><Steps lang={lang} /><p className="gx-ai-text">{en ? 'This collaboration flow is free and uses no Gigra credits. Your AI provider may charge separately.' : '這套協作流程免費，不扣 Gigra 點數。你使用的 AI 服務可能另行收費。'}</p></div><Steps lang={lang} full /><section className="gx-section gx-muted-bg"><div className="gx-container gx-split"><h2>{en ? 'Nothing changes until you approve.' : 'AI 不會在你沒同意的情況下改動作品。'}</h2><div><h3>{en ? 'Work from your AI client' : '從你的 AI 客戶端操作'}</h3><p>{en ? 'Connect Claude Desktop, Claude Code or Codex over MCP. Read your project and propose changes, then accept or reject them in Gigra. Coming soon with the app.' : '用 Claude Desktop、Claude Code 或 Codex 透過 MCP 讀取工程、提出修改，再到 Gigra 接受或拒絕。隨 App 即將推出。'}</p><a className="gx-more" href={`${pathFor(lang, 'manual')}#mcp`}>{en ? 'Read the setup guide' : '閱讀設定方式'} →</a></div></div></section><Cta lang={lang} /></>;
}

function Faq({ lang }) {
  const en = lang === 'en';
  return <section className="gx-section" id="faq"><div className="gx-container"><h2>{en ? 'Frequently asked questions' : '常見問題'}</h2><div className="gx-faq">{faqFor(lang).map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></section>;
}

function Pricing({ lang }) {
  const en = lang === 'en';
  const plans = [[en ? 'Starter pack' : '體驗包', 'NT$150', '4,000'], [en ? 'Standard pack' : '標準包', 'NT$450', '12,000'], [en ? 'Large pack' : '大量包', 'NT$1,200', '32,000'], [en ? 'Monthly' : '月訂閱', en ? 'NT$390/month' : 'NT$390／月', '11,000']];
  return <><PageHeading lang={lang} title={labels[lang][3]} text={en ? 'US$99.99 once. No subscription required. Working on a song with AI uses no Gigra credits. Cloud AI is optional and uses credits.' : 'Gigra 買斷 NT$3,490，一次購買，不需訂閱。人和 AI 一起改歌不扣點數；雲端 AI 選用，依點數計費。'} /><div className="gx-container gx-pricing-grid"><div className="gx-panel"><h2>{en ? 'DAW license' : 'DAW 買斷'}</h2><p className="gx-price">{en ? 'US$99.99' : 'NT$3,490'}</p><p>{en ? 'NT$3,490 in Taiwan. One-time purchase.' : '約 US$99.99，一次購買。'}</p><ul className="gx-checks">{[en ? 'All DAW features' : '包含 DAW 全部功能', en ? 'Free 1.x updates. Upgrade pricing for 2.0.' : '1.x 更新免費，2.0 另提供升級價', en ? 'Free AI collaboration, with no Gigra credits' : 'AI 協作免費，不扣 Gigra 點數', en ? 'No subscription required' : '不需要訂閱'].map(text => <li key={text}><Check size={18} aria-hidden="true" />{text}</li>)}</ul><a className="gx-button" href={pathFor(lang, 'waitlist')}>{en ? 'View waitlist' : '查看候補名單'}</a></div>
    <div className="gx-panel"><h2>{en ? 'Cloud AI credits' : '雲端 AI 點數'}</h2><div className="gx-table-wrap" role="region" aria-label={en ? 'Credit plans' : '點數方案'} tabIndex="0"><table><caption>{en ? 'Charged in NT$. Taiwan business tax included.' : '以新台幣計價，價格含營業稅。'}</caption><thead><tr>{(en ? ['Plan', 'Price', 'Credits', 'Valid for'] : ['方案', '價格', '點數', '效期']).map(text => <th scope="col" key={text}>{text}</th>)}</tr></thead><tbody>{plans.map(([name, price, credits], i) => <tr key={name}><th scope="row">{name}</th><td>{price}</td><td>{credits}{i === 3 ? (en ? '/month' : '／月') : ''}</td><td>{i < 3 ? (en ? '12 months' : '購買後 12 個月') : (en ? 'Current period; carry over one period' : '當期有效，可保留到下一期')}</td></tr>)}</tbody></table></div><p>{en ? 'A 3-minute AI vocal or song sketch uses roughly 200–400 credits. Final numbers: TBC after GPU testing.' : '3 分鐘的 AI 歌手或做成歌，約 200–400 點。正式數字待 GPU 實測後公布（待確認）。'}</p><p className="gx-fine">{en ? 'Credits closest to expiry are used first. Failed jobs cost nothing. Monthly credits expire after the carry-over period.' : '先用最快到期的點數。工作失敗不扣點。月訂閱未用完可保留到下一期，再下一期到期。'}</p></div></div>
    <section className="gx-section"><div className="gx-container"><h2>{en ? 'What is included, and what uses credits?' : '哪些包含在買斷裡，哪些用點數'}</h2><div className="gx-table-wrap" role="region" aria-label={en ? 'Feature and credit comparison' : '功能與點數對照'} tabIndex="0"><table><thead><tr>{(en ? ['Feature', 'DAW license', 'Gigra credits'] : ['功能', 'DAW 買斷', 'Gigra 點數']).map(text => <th scope="col" key={text}>{text}</th>)}</tr></thead><tbody>{[
      [en ? 'Recording, MIDI, arranging, mixing, automation, instruments, correction' : '錄音、MIDI、編排、混音、自動化、樂器、校正', en ? 'Included' : '包含', en ? 'None' : '不需要'],
      [en ? 'Video scoring, export, Audio Unit plug-ins' : '影片配樂、匯出、Audio Unit 外掛', en ? 'Included' : '包含', en ? 'None' : '不需要'],
      [labels[lang][2], en ? 'Free collaboration' : '協作功能免費', en ? 'None' : '不需要'],
      [en ? 'Versions and A/B comparison' : '版本與對照聽', en ? 'Included' : '包含', en ? 'None' : '不需要'],
      [en ? 'Lyric and mix suggestions' : '歌詞與混音建議', en ? 'Your own AI provider API key' : '用你自己的 AI 服務 API 金鑰', en ? 'None; provider fees may apply' : '不需要；AI 服務可能另收費'],
      [en ? 'AI vocals, song sketch, partial redo' : 'AI 歌手、做成歌、局部重做', en ? 'Optional cloud service' : '選用雲端服務', en ? 'Account and credits required' : '登入帳號，使用點數'],
      [en ? 'Loops and backing (coming soon)' : 'Loop 與伴奏（即將推出）', en ? 'Optional cloud service' : '選用雲端服務', en ? 'Credits required' : '使用點數'],
      [en ? '1.x updates' : '1.x 版更新', en ? 'Free' : '免費', en ? 'None' : '不需要'],
    ].map(row => <tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td><td>{row[2]}</td></tr>)}</tbody></table></div></div></section><Faq lang={lang} /><Cta lang={lang} /></>;
}

function Waitlist({ lang }) {
  const en = lang === 'en';
  return <><section className="gx-hero"><div className="gx-container gx-split"><div><img src="/gigra/icon.svg" width="88" height="88" alt="Gigra" /><span className="gx-badge">{en ? 'Coming soon' : '即將推出'}</span><h1>{en ? 'Join the Gigra waitlist' : '加入 Gigra 候補名單'}</h1><p className="gx-lead">{en ? 'Write, record and arrange on your Mac. US$99.99 once, with free 1.x updates.' : '在 Mac 上寫歌、錄音、編曲，AI 幫你改到對為止。買斷 NT$3,490，1.x 版更新免費。'}</p>
    {/* TODO: Connect an owner-approved backend and publish the Gigra privacy notice before enabling collection. */}
    <form className="gx-waitlist" onSubmit={event => event.preventDefault()} aria-describedby="waitlist-status"><fieldset disabled><legend>{en ? 'Waitlist registration' : '候補登記'}</legend><label htmlFor="gigra-email">Email</label><div className="gx-actions"><input id="gigra-email" type="email" placeholder="you@example.com" autoComplete="off" /><button className="gx-button" type="submit">{en ? 'Opening soon' : '即將開放'}</button></div></fieldset><p id="waitlist-status" className="gx-pending">{en ? 'Registration is not open. No email is collected. Waitlist purpose and privacy notice: TBC.' : '登記尚未開放，目前不收集 Email。名單用途說明與隱私權政策：待確認。'}</p></form></div><div className="gx-panel"><h2>{en ? 'Made for your Mac' : '在你的 Mac 上寫歌'}</h2><dl className="gx-feature-list">{[[en ? 'DAW license' : 'DAW 買斷', en ? 'US$99.99 once' : 'NT$3,490，一次購買'], [en ? 'Platform' : '平台', 'macOS 15+'], [en ? 'Lightweight' : '輕量', en ? '64 × 200 project: about 270 MB' : '64 × 200 工程：約 270 MB'], [en ? 'AI collaboration' : 'AI 協作', en ? 'Free, no Gigra credits' : '免費，不扣 Gigra 點數']].map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl></div></div></section>
    <section className="gx-section gx-muted-bg"><div className="gx-container"><h2>{en ? 'A place for downloads, when Gigra ships.' : '上市後，這裡也會提供下載。'}</h2><div className="gx-grid gx-three"><div className="gx-panel"><h3>{en ? 'Download Gigra' : '下載 Gigra'}</h3><button className="gx-button gx-secondary" disabled>{en ? 'Not available yet' : '尚未開放'}</button><p className="gx-pending">{en ? 'Installer and licensing: TBC' : '安裝檔與授權方式：待確認'}</p></div><a className="gx-panel" href={pathFor(lang, 'release-notes')}><h3>{labels[lang][5]}</h3><p>{en ? 'See what changed in 0.2.0.' : '看看 0.2.0 改了什麼。'}</p><ArrowRight aria-hidden="true" /></a><a className="gx-panel" href={pathFor(lang, 'manual')}><h3>{labels[lang][6]}</h3><p>{en ? 'Get started and connect your AI client.' : '開始寫歌，連接你的 AI 客戶端。'}</p><ArrowRight aria-hidden="true" /></a></div></div></section><Requirements lang={lang} /></>;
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
    ['Discuss the song in context', 'Drop listening notes during playback and open a collaboration bubble on the timeline. Collaboration, proposals, notes and the inspector share the right panel.'],
    ['See and revisit your versions', 'A new version lane uses author colors, groups dense history and lets you switch versions alongside A/B comparison.'],
    ['MCP proposals, accepted by you', 'Your AI client can read the project and propose mix, MIDI, arrangement or lyric changes. Connections are off by default and require approval. Accept project edits in the app.'],
    ['Edit MIDI as a score', 'A score tab adds clefs, display quantization, two voices and lyrics, with PDF export, printing and MusicXML 4.0 export.'],
    ['Launch clips and scenes', 'Trigger audio and MIDI clips on beats or bars, and record a performance into undoable timeline regions.'],
    ['Macros and multi-zone sampling', 'Up to eight macros per track control multiple parameters. The sampler adds key and velocity layers, round-robin groups and release samples.'],
    ['Keyboard, VoiceOver and control surfaces', 'New accessibility actions, focus navigation and status announcements, plus MCU control-surface pairing and feedback.'],
  ],
};
function Releases({ lang }) {
  const en = lang === 'en';
  return <><PageHeading lang={lang} title={labels[lang][5]} text={en ? 'The changes you can hear and use.' : '每一版改了什麼，都留在這裡。'} /><div className="gx-container gx-reading"><article className="gx-release"><div className="gx-release-title"><h2>0.3.0</h2><span className="gx-badge">{en ? 'Upcoming' : '即將推出'}</span></div><p>{en ? 'Release date and final scope: TBC. Upcoming work includes a loop library and further time and pitch editing. These are unreleased development items, subject to change.' : '發布日期與最終功能：待確認。開發中項目包含素材庫與進一步的時間、音高編輯；尚未發行，內容可能調整。'}</p></article><article className="gx-release"><div className="gx-release-title"><h2>0.2.0</h2><time dateTime="2026-12-04">2026-12-04</time></div><p className="gx-lead">{en ? 'First external test version. The app is now called Gigra, with an interface centered on AI collaboration.' : '第一個對外測試版。產品正式改名 Gigra，介面以 AI 協作為主。'}</p><p className="gx-pending">{en ? 'The app changelog records these additions; several native, hardware and accessibility acceptance checks remain pending. Public downloads are not open yet.' : '以下為 App 變更紀錄摘要；多項原生、硬體與輔助使用驗收仍待完成。公開下載尚未開放。'}</p>{releaseItems[lang].map(([title, text]) => <section key={title}><h3>{title}</h3><p>{text}</p></section>)}</article></div><Cta lang={lang} /></>;
}

function Manual({ lang }) {
  const en = lang === 'en';
  const binary = '/Applications/IronvoxDAW.app/Contents/MacOS/ironvox-mcp';
  return <><PageHeading lang={lang} title={labels[lang][6]} text={en ? 'Start a project, listen, and work through a change with AI.' : '從第一個工程開始，聽見問題，再和 AI 一起修改。'} /><div className="gx-container gx-manual"><nav className="gx-manual-nav" aria-label={en ? 'Manual chapters' : '手冊章節'}>{[['start', en ? 'Getting started' : '開始使用'], ['workflow', en ? 'AI collaboration' : '五步驟 AI 協作'], ['mcp', 'MCP'], ['requirements', en ? 'Requirements' : '系統需求']].map(([id, title]) => <a href={`#${id}`} key={id}>{title}</a>)}</nav><div className="gx-reading"><section id="start"><h2>{en ? 'Getting started' : '開始使用'}</h2><p className="gx-pending">{en ? 'Installer, license activation and final installation steps: TBC. Downloads are not open yet.' : '安裝檔、授權啟用與正式安裝步驟：待確認。下載尚未開放。'}</p><ol>{(en ? ['Open Gigra and create or open a project.', 'Choose your audio input and output before recording. Exact first-run device setup: TBC.', 'Record audio, import material or add a MIDI instrument track. Arrange your song on the timeline.', 'Save the project. Use versions and A/B comparison to revisit edits, then export audio or MIDI.'] : ['開啟 Gigra，建立新工程或開啟既有工程。', '錄音前先選好音訊輸入與輸出。首次裝置設定的正式步驟：待確認。', '錄下聲音、匯入素材，或新增 MIDI 樂器軌，在時間軸編排歌曲。', '儲存工程。用版本與 A/B 對照修改結果，再匯出音訊或 MIDI。']).map(text => <li key={text}>{text}</li>)}</ol></section>
    <section id="workflow"><h2>{en ? 'Five steps for AI collaboration' : '五步驟 AI 協作'}</h2><ol className="gx-manual-steps">{content[lang].flow.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol><p className="gx-ai-text">{en ? 'Free collaboration, with no Gigra credits. Your AI provider may charge for its service.' : '協作功能免費，不扣 Gigra 點數。你使用的 AI 服務可能另行收費。'}</p><p>{en ? 'The AI never changes your project without your approval. Mix and arrangement edits can be compared and undone. Lyric previews use their own line-by-line comparison and version flow.' : 'AI 不會在你沒同意的情況下改動作品。混音與編排修改可以對照、復原；歌詞預覽使用逐行差異與自己的版本流程。'}</p></section>
    <section id="mcp"><h2>{en ? 'Connect your MCP client' : '連接你的 MCP 客戶端'}</h2><p>{en ? 'Gigra includes ironvox-mcp. Connections are off by default. Start your AI client yourself; Gigra does not launch it, request its credentials or call its model for it.' : 'Gigra 內附 ironvox-mcp，外部連線預設關閉。請自行啟動 AI 客戶端；Gigra 不會啟動客戶端、索取其憑證或替它呼叫模型。'}</p><ol>{(en ? ['Open Gigra and your project.', 'In Preferences → AI connections, enable Allow external AI connections.', 'Copy the configuration for your client from that screen. It uses the actual app path.', 'Reconnect your client. Approve this connection in Gigra, or deny it. A request with no response is denied after 60 seconds.'] : ['開啟 Gigra 與工程。', '到「偏好設定 → AI 連線」開啟「允許外部 AI 連線」。', '從該頁複製對應客戶端的設定，介面會使用目前 App 的實際路徑。', '在客戶端重新連線，再到 Gigra 核准這次連線或拒絕。60 秒未回應視為拒絕。']).map(text => <li key={text}>{text}</li>)}</ol><p className="gx-pending">{en ? 'The examples below retain the installation path in the app documentation. The final Gigra bundle name is TBC. Use the snippet from Preferences if your path differs. Merge settings without overwriting existing servers.' : '以下保留 App 文件中的安裝路徑。Gigra 正式 bundle 名稱：待確認。路徑不同時以偏好設定提供的片段為準；請合併設定，保留既有伺服器。'}</p>
    <h3>Claude Code</h3><pre><code>{`claude mcp add ironvox -- "${binary}"`}</code></pre><h3>Codex</h3><p>{en ? 'Add to' : '加入'} <code>~/.codex/config.toml</code>：</p><pre><code>{`[mcp_servers.ironvox]\ncommand = "${binary}"`}</code></pre><h3>Claude Desktop</h3><pre><code>{JSON.stringify({ mcpServers: { ironvox: { command: binary } } }, null, 2)}</code></pre>
    <h3>{en ? 'Try a small proposal' : '先試一個小修改'}</h3><blockquote>{en ? 'Check the available operations with get_operations. Propose lowering the master output by one decibel, and wait for me to accept it in Gigra.' : '先用 get_operations 確認權限，提案將主輸出降低一分貝，等我在 Gigra 接受。'}</blockquote><p>{en ? 'Read the proposal in the AI panel, then accept or reject it. Changing projects or versions can expire pending proposals. Each new connection needs approval; authorization is not restored after an app restart.' : '在 AI 面板閱讀提案，再選擇接受或拒絕。工程或版本改變可能使提案過期。每條新連線都需重新核准，App 重啟後不會恢復授權。'}</p>
    <h3>{en ? 'Permissions and disconnecting' : '權限與中斷'}</h3><p>{en ? 'Adjust reading and proposal categories in the approval dialog. Turn off the main connection switch to disconnect all clients. Client names are self-reported, and local programs running as your user remain within the trust boundary.' : '可在核准視窗調整讀取與各類提案權限。關閉連線總開關會中斷所有客戶端。客戶端名稱由客戶端自行提供；以你使用者身分執行的本機程式仍位於信任邊界內。'}</p><p>{en ? 'MCP does not provide playback control, export, file import, arbitrary file access or arbitrary network requests. Available edits depend on the permissions returned by get_operations.' : 'MCP 不提供播放控制、匯出、檔案匯入、任意檔案存取或任意網路請求。可提出哪些修改，以 get_operations 回傳的權限為準。'}</p>
    <h3>{en ? 'If the connection fails' : '連不上時'}</h3><p>{en ? 'Check that Gigra and a project are open, the connection switch is on, and the client path matches Preferences. Reconnect and approve again. If a data request is too large, narrow its range.' : '確認 Gigra 與工程已開啟、連線總開關已開，客戶端路徑與偏好設定一致。重新連線後再次核准。資料範圍過大時，請縮小範圍。'}</p></section></div></div><Requirements lang={lang} /></>;
}

export default function Gigra({ lang = 'zh-TW', page = '' }) {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const en = lang === 'en';
  const titles = labels[lang];
  useEffect(() => {
    if (!menu) return;
    const close = event => { if (event.key === 'Escape') { setMenu(false); menuRef.current?.focus(); } };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);
  const views = { '': Home, features: Features, 'features/ai': Ai, pricing: Pricing, waitlist: Waitlist, 'release-notes': Releases, manual: Manual };
  const View = pages.includes(page) ? views[page] : null;
  return <div className="gx-site"><a className="gx-skip" href="#gigra-main">{en ? 'Skip to content' : '跳到主要內容'}</a><header className="gx-nav"><div className="gx-container gx-nav-inner"><a className="gx-brand" href={pathFor(lang)}><img src="/gigra/icon.svg" width="42" height="42" alt="" /><span>Gigra</span></a><nav id="gigra-navigation" className={`gx-navigation ${menu ? 'is-open' : ''}`} aria-label={en ? 'Main navigation' : '主選單'}>{[1, 2, 3, 5, 6].map(index => <a key={index} aria-current={page === pages[index] ? 'page' : undefined} href={pathFor(lang, pages[index])}>{titles[index]}</a>)}<a href={`${pathFor(lang, 'features')}#light`}>{en ? 'Lightweight' : '輕量'}</a></nav><a className="gx-language" href={pathFor(en ? 'zh-TW' : 'en', page)} lang={en ? 'zh-TW' : 'en'} hrefLang={en ? 'zh-TW' : 'en'}>{en ? '繁中' : 'EN'}</a><a className="gx-button gx-nav-cta" href={pathFor(lang, 'waitlist')}>{en ? 'Waitlist' : '候補名單'}</a><button ref={menuRef} className="gx-menu" aria-label={en ? (menu ? 'Close menu' : 'Open menu') : (menu ? '關閉選單' : '開啟選單')} aria-expanded={menu} aria-controls="gigra-navigation" onClick={() => setMenu(!menu)}>{menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button></div></header>
    <main id="gigra-main" tabIndex="-1">{View ? <View lang={lang} /> : <><PageHeading lang={lang} title={en ? 'Page not found' : '找不到頁面'} /><div className="gx-container"><a className="gx-button" href={pathFor(lang)}>{en ? 'Back to Gigra' : '回到 Gigra 首頁'}</a></div></>}</main>
    <footer className="gx-footer"><div className="gx-container"><div className="gx-footer-grid"><div><a className="gx-brand" href={pathFor(lang)}><img src="/gigra/icon.svg" width="44" height="44" alt="" />Gigra</a><p>{en ? 'Developed in Taiwan by Dudu Technology Ltd.' : 'Gigra 由嘟嘟數位科技有限公司（台灣，統一編號 94139082）開發。'}</p><a href="/">Dudu Technology Ltd.</a></div><nav aria-label={en ? 'Product pages' : '產品頁面'}><h2>{en ? 'Product' : '產品'}</h2>{[0, 1, 2, 3, 4].map(index => <a key={index} href={pathFor(lang, pages[index])}>{titles[index]}</a>)}</nav><nav aria-label={en ? 'Resources' : '資源'}><h2>{en ? 'Resources' : '資源'}</h2><a href={`${pathFor(lang, 'features')}#requirements`}>{en ? 'System requirements' : '系統需求'}</a><a href={`${pathFor(lang, 'pricing')}#faq`}>{en ? 'FAQ' : '常見問題'}</a>{[5, 6].map(index => <a key={index} href={pathFor(lang, pages[index])}>{titles[index]}</a>)}</nav><div><h2>{en ? 'Contact and policies' : '聯絡與政策'}</h2><a href="mailto:info@dudustudio.monster">info@dudustudio.monster</a><p className="gx-pending">{en ? 'Gigra terms of sale and privacy policy: TBC' : 'Gigra 銷售條款與隱私權政策：待確認'}</p></div></div><div className="gx-footer-bottom"><p>{en ? 'Some cloud AI features are Powered by Stability AI. Some components are provided under the ' : '雲端 AI 部分功能 Powered by Stability AI。部分元件依 '}<a href="https://ai.google.dev/gemma/terms">{en ? 'Gemma Terms of Use.' : 'Gemma 使用條款提供。'}</a></p><p>{en ? 'Last updated: ' : '最後更新：'}2026-12-04</p></div></div></footer>
  </div>;
}
