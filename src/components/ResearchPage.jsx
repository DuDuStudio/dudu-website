import { ArrowDown } from 'lucide-react';
import PlanBArchitectureSvg from './PlanBArchitectureSvg';
import { companyCopy } from '../data/companyContent';

export default function ResearchPage({ lang = 'zh-TW' }) {
  const copy = companyCopy[lang].researchPage;
  const en = lang === 'en';

  return (
    <>
      <section
        className="ed-subhead"
        id="research-top"
        data-chapter="true"
        data-chapter-visible="true"
        data-qa-hero="true"
      >
        <div className="container ed-subhead__in">
          <div>
            <p className="ed-subhead__crumb">{copy.breadcrumb}</p>
            <h1>{copy.h1}</h1>
          </div>
          <div className="ed-subhead__aside">
            <p className="ed-subhead__lead">{copy.lead}</p>
            <div>
              <a
                className="btn btn--primary"
                href="#architecture-map"
                data-qa-primary-cta="true"
              >
                {en ? 'Inspect Interactive Map' : '操作互動架構圖譜'}
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="sect" id="architecture-map" data-chapter="true">
        <PlanBArchitectureSvg lang={lang} />
      </section>

      <section className="sect" id="principles" data-chapter="true">
        <div className="sect__header">
          <div className="sect__header-main">
            <span className="ed-chapter-num">03 / PRINCIPLES</span>
            <h2>{copy.principlesHeading}</h2>
          </div>
          <p className="sect__lead">{copy.principlesLead}</p>
        </div>

        <ol className="ed-index-list">
          {copy.principles.map((item, idx) => (
            <li className="ed-index-row" key={item.title}>
              <span className="ed-index-row__code">0{idx + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <span />
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
