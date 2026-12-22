import { ArrowDownRight } from 'lucide-react';
import { companyCopy } from '../data/companyContent';

const Hero = ({ lang = 'zh-TW' }) => {
  const copy = companyCopy[lang].hero;

  return (
    <section className="hero">
      <div className="hero__in">
        <div className="hero__copy">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.h1}</h1>
          <p className="hero__lead">{copy.lead}</p>
          <div className="hero__cta">
            <a className="btn btn--primary" href="#divisions">
              {copy.ctaPrimary}
            </a>
            <a className="btn btn--secondary" href="#contact">
              {copy.ctaSecondary}
            </a>
          </div>
        </div>

        <aside className="hero__panel" aria-label={copy.panelLabel}>
          <p className="hero__panel-label">{copy.panelLabel}</p>
          <ul className="hero__tracks">
            {copy.panelItems.map((item) => (
              <li key={item.code} className={`hero__track hero__track--${item.accent}`}>
                <a href={item.href}>
                  <span className="hero__track-code mono">{item.code}</span>
                  <span className="hero__track-body">
                    <strong>{item.name}</strong>
                    <span>{item.detail}</span>
                  </span>
                  <ArrowDownRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
};

export default Hero;
