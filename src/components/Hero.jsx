import { ArrowDown } from 'lucide-react';
import ParallaxStage from './ParallaxStage';
import { companyCopy } from '../data/companyContent';

const Hero = ({ lang = 'zh-TW' }) => {
  const copy = companyCopy[lang].hero;

  return (
    <ParallaxStage
      className="company-hero"
      sceneSrc="/assets/parallax/company-s1-scene.webp"
      midSrc="/assets/parallax/company-s1-mid.webp"
      nearSrc="/assets/parallax/company-s1-near.webp"
      mobileSrc="/assets/parallax/company-s1-mobile.webp"
    >
      <div className="hero__in">
        <div className="hero__pocket">
          <h1>
            {lang === 'zh-TW' ? (
              <>
                <span className="h1-clause">以系統工程打造可控的</span>{' '}
                <span className="h1-clause">AI 工具與專業軟體</span>
              </>
            ) : (
              copy.h1
            )}
          </h1>
          <p className="hero__lead">{copy.lead}</p>
          <div className="hero__cta">
            <a
              className="btn btn--hero"
              href="#divisions"
              data-qa-primary-cta="true"
            >
              {copy.ctaPrimary}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </ParallaxStage>
  );
};

export default Hero;
