import { ArrowDown, ArrowRight } from 'lucide-react';
import ParallaxStage from './ParallaxStage';
import SignalTopologyCanvas from './SignalTopologyCanvas';
import { companyCopy, companyPathFor } from '../data/companyContent';

const Hero = ({ lang = 'zh-TW' }) => {
  const copy = companyCopy[lang].hero;
  const researchHref = companyPathFor(lang, 'research');

  return (
    <ParallaxStage
      className="company-hero hero-stage v3-dot-grid"
      sceneSrc="/assets/parallax/company-s1-scene.webp"
      midSrc="/assets/parallax/company-s1-mid.webp"
      nearSrc="/assets/parallax/company-s1-near.webp"
      mobileSrc="/assets/parallax/company-s1-mobile.webp"
    >
      <SignalTopologyCanvas />
      <div className="hero__in">
        <div className="hero__pocket">
          <h1 className={lang === 'zh-TW' ? 'hero__h1--zh' : 'hero__h1--en'}>
            <span className="h1-clause">{copy.h1Line1}</span>{' '}
            <span className="h1-clause">{copy.h1Line2}</span>
          </h1>
          <p className="hero__lead">{copy.lead}</p>
          <div className="hero__cta">
            <a
              className="btn btn--hero-cobalt"
              href="#lab-switcher"
              data-qa-primary-cta="true"
            >
              {copy.ctaPrimary}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a className="btn btn--hero-outline" href={researchHref}>
              {copy.ctaSecondary}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero__index v3-crosshair-box" aria-label={copy.versionsLabel}>
          <ul className="hero__versions">
            {copy.versions.map((item) => (
              <li key={item.name} className="hero__version-item">
                <span className="hero__version-name">{item.name}</span>
                <span className="hero__version-num mono">{item.version}</span>
                <span className="hero__version-note">{item.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ParallaxStage>
  );
};

export default Hero;
