import { ArrowDown } from 'lucide-react';
import PlanBArchitectureSvg from './PlanBArchitectureSvg';
import { companyCopy } from '../data/companyContent';

export default function ResearchPage({ lang = 'zh-TW' }) {
  const copy = companyCopy[lang].researchPage;
  const en = lang === 'en';

  return (
    <>
      <section className="subpage-stage v3-dot-grid" data-qa-hero="true">
        <div className="container subpage-stage__in">
          <p className="subpage-stage__crumb mono">{copy.breadcrumb}</p>
          <h1>{copy.h1}</h1>
          <p className="subpage-stage__lead">{copy.lead}</p>
          <div className="subpage-stage__cta">
            <a
              className="btn btn--hero-cobalt"
              href="#architecture-map"
              data-qa-primary-cta="true"
            >
              {en ? 'Inspect Interactive Map' : '操作互動架構圖譜'}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="sect" id="architecture-map">
        <PlanBArchitectureSvg lang={lang} />
      </section>

      <section className="sect" id="principles">
        <div className="sect__header v3-reveal" style={{ '--stagger': 0 }}>
          <h2>{copy.principlesHeading}</h2>
          <p className="sect__lead">{copy.principlesLead}</p>
        </div>

        <div className="cols">
          {copy.principles.map((item, idx) => (
            <article
              className="v3-panel principle-card v3-reveal"
              style={{ '--stagger': idx + 1 }}
              key={item.title}
            >
              <span className="principle-card__idx mono">0{idx + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
