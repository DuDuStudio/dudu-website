import { ArrowRight, ArrowUpRight } from 'lucide-react';
import ecosystem from '../data/ecosystem.json';
import { companyCopy } from '../data/companyContent';

export default function HomeRoutes({ lang = 'zh-TW' }) {
  const copy = companyCopy[lang].routes;
  const quick = companyCopy[lang].quickContact;
  const { legalEntity } = ecosystem;

  return (
    <section className="sect sect--routes" id="explore">
      <div className="sect__header v3-reveal" style={{ '--stagger': 0 }}>
        <h2>{copy.heading}</h2>
        <p className="sect__lead">{copy.lead}</p>
      </div>

      <div className={`route-grid route-grid--${copy.items.length}`}>
        {copy.items.map((item, idx) => (
          <article
            key={item.id}
            className={`v3-panel route-card route-card--${item.accent} v3-reveal`}
            style={{ '--stagger': idx + 1 }}
          >
            <span className="route-card__code mono">{item.code}</span>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
            <a className="route-card__cta" href={item.href}>
              {item.cta}
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </article>
        ))}
      </div>

      <div
        id="quick-contact"
        className="quick-contact v3-crosshair-box v3-reveal"
        style={{ '--stagger': 4 }}
      >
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
