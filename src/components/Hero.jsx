import { withWaitlistUtm, WaitlistUtmContext } from '../gigra/useWaitlistUtm.js';
import { useContext, useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { companyCopy, companyPathFor, duduClawVersion } from '../data/companyContent';
import { HERO_CAPTURE } from '../gigra/demosData';
import PosterCrosshairs from './PosterCrosshairs';

export default function Hero({ lang = 'zh-TW' }) {
  const utm = useContext(WaitlistUtmContext);
  const [reel, setReel] = useState(1);
  const [hasCut, setHasCut] = useState(false);
  const en = lang === 'en';
  const copy = companyCopy[lang].hero;
  const researchHref = companyPathFor(lang, 'research');
  const reels = [
    {
      name: 'GIGRA',
      version: '0.4.0',
      frame: 'DAW / 07A',
      src: HERO_CAPTURE.webpSrc,
      alt: HERO_CAPTURE.alt[lang],
      href: en ? '/en/gigra/' : '/gigra/',
    },
    {
      name: 'VETTALON',
      version: 'v0.17.0',
      frame: 'RUST / CLI',
      src: '/assets/reels/vettalon.webp',
      alt: en ? 'Vettalon CLI release command output' : 'Vettalon CLI 的版本與指令輸出',
      href: 'https://vettalon.dudustudio.monster/',
    },
    {
      name: 'DUDUCLAW',
      version: duduClawVersion,
      frame: 'LOCAL / CONSOLE',
      src: '/assets/reels/duduclaw.webp',
      alt: en
        ? `DuDuClaw Console v1.74.0 task board screenshot included in the official ${duduClawVersion} documentation`
        : `DuDuClaw Console v1.74.0 任務看板實景截圖，收錄於官方 ${duduClawVersion} 文件`,
      caption: en
        ? `Official ${duduClawVersion} docs · Console v1.74.0 capture`
        : `官方 ${duduClawVersion} 文件 · Console v1.74.0 實景`,
      href: 'https://duduclaw.dudustudio.monster/',
    },
    {
      name: 'HARBOR DUSK',
      version: 'IN DEV',
      frame: 'CIJIN / 3D',
      src: '/assets/reels/harbor-dusk.webp',
      alt: en ? 'Harbor Dusk prototype running in Godot' : '港暮工作室於 Godot 執行的遊戲原型',
      href: `${researchHref}?node=games#architecture-map`,
    },
  ];
  useEffect(() => {
    for (const name of ['vettalon', 'duduclaw', 'harbor-dusk']) {
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = `/assets/reels/${name}.webp`;
    }
  }, []);

  const active = reels[reel - 1];

  return (
    <section
      className="poster"
      id="spread-top"
      data-chapter="true"
      data-chapter-visible="true"
      data-qa-hero="true"
      data-reel={reel}
    >
      <div className="poster__paper">
        <PosterCrosshairs />
        <h1 className={en ? 'poster__title poster__title--en' : 'poster__title'}>
          <span>{copy.h1Line1}</span>
          <span>{copy.h1Line2}</span>
        </h1>
      </div>
      <div className="cinema" data-cut={hasCut ? 'true' : undefined}>
        <figure className="cinema__screen">
          <img
            key={active.src}
            className="cinema__frame"
            src={active.src}
            alt={active.alt}
            fetchPriority={reel === 1 ? 'high' : undefined}
          />
          <figcaption className="cinema__slate">
            <div className="cinema__slate-meta" aria-live="polite" aria-atomic="true">
              <span className="cinema__coordinates mono">0{reel} / {active.frame}</span>
              {active.caption && <span className="cinema__capture-note">{active.caption}</span>}
            </div>
            <a href={withWaitlistUtm(active.href, utm)} className="cinema__link" data-qa-primary-cta="true">
              <span>{active.name} {active.version}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </figcaption>
        </figure>
        <div className="cinema__index" role="group" aria-label={en ? 'Product reels' : '產品影帶索引'}>
          {reels.map((item, index) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={reel === index + 1}
              onClick={() => {
                if (reel === index + 1) return;
                setReel(index + 1);
                setHasCut(true);
              }}
            >
              <span className="mono">0{index + 1}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
