import { useContext } from 'react';
import { withWaitlistUtm, WaitlistUtmContext } from '../gigra/useWaitlistUtm.js';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import ecosystem from '../data/ecosystem.json';
import { companyCopy } from '../data/companyContent';

export default function HomeRoutes({ lang = 'zh-TW' }) {
  const utm = useContext(WaitlistUtmContext);
  const copy = companyCopy[lang].routes;
  const quick = companyCopy[lang].quickContact;
  const { legalEntity } = ecosystem;

  return (
    <section className="sect" id="explore" data-chapter="true">
      <div className="sect__header">
        <div className="sect__header-main">
          <span className="ed-chapter-num">04 / DIRECTORY</span>
          <h2>{copy.heading}</h2>
        </div>
        <p className="sect__lead">{copy.lead}</p>
      </div>

      <ol className="ed-index-list">
        {copy.items.map((item) => (
          <li key={item.id} className="ed-index-row">
            <span className="ed-index-row__code">{item.code}</span>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
            <a className="ed-index-row__cta" href={withWaitlistUtm(item.href, utm)}>
              {item.cta}
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>

      <div id="quick-contact" className="quick-contact">
        <div className="quick-contact__group">
          <span className="quick-contact__label mono">{quick.label}</span>
          <a href={`mailto:${legalEntity.legalEmail}`}>{legalEntity.legalEmail}</a>
          <a href={`tel:${legalEntity.companyPhone.replace(/-/g, '')}`} className="mono">
            {legalEntity.companyPhoneDisplay}
          </a>
        </div>
        <div className="quick-contact__group">
          <span className="quick-contact__label mono">{quick.distributorLabel}</span>
          <a href={quick.distributorHref} target="_blank" rel="noopener noreferrer">
            {quick.distributorName}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
