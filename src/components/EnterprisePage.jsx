import { ArrowDown, ArrowUpRight } from 'lucide-react';
import ecosystem from '../data/ecosystem.json';
import { companyCopy } from '../data/companyContent';

export default function EnterprisePage({ lang = 'zh-TW' }) {
  const copy = companyCopy[lang].enterprisePage;
  const en = lang === 'en';
  const { legalEntity } = ecosystem;
  const address = en ? legalEntity.addressEn : legalEntity.addressZh;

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
              href="#enterprise-contact"
              data-qa-primary-cta="true"
            >
              {en ? 'Direct Vendor Contact' : '查看原廠聯絡窗口'}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="sect" id="enterprise-scope">
        <div className="sect__header v3-reveal" style={{ '--stagger': 0 }}>
          <h2>{copy.capabilitiesHeading}</h2>
        </div>

        <div className="cols">
          {copy.capabilities.map((item, idx) => (
            <article
              className="v3-panel principle-card v3-reveal"
              style={{ '--stagger': idx + 1 }}
              key={item.code}
            >
              <span className="principle-card__idx mono">{item.code}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="sect" id="enterprise-contact">
        <div className="sect__header v3-reveal" style={{ '--stagger': 0 }}>
          <h2>{copy.contactHeading}</h2>
          <p className="sect__lead">{copy.contactLead}</p>
        </div>

        <div className="contact-grid">
          <article className="v3-panel contact-block v3-reveal" style={{ '--stagger': 1 }}>
            <h3>{copy.vendor.title}</h3>
            <p>{copy.vendor.desc}</p>
            <dl className="contact-dl">
              <div>
                <dt>{copy.vendor.emailLabel}</dt>
                <dd>
                  <a href={`mailto:${legalEntity.legalEmail}`}>{legalEntity.legalEmail}</a>
                </dd>
              </div>
              <div>
                <dt>{copy.vendor.phoneLabel}</dt>
                <dd>
                  <a href={`tel:${legalEntity.companyPhone.replace(/-/g, '')}`} className="mono">
                    {legalEntity.companyPhoneDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt>{copy.vendor.githubLabel}</dt>
                <dd>
                  <a href={legalEntity.githubUrl} target="_blank" rel="noopener noreferrer">
                    github.com/zhixuli0406 <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div>
                <dt>{copy.vendor.addressLabel}</dt>
                <dd>{address}</dd>
              </div>
            </dl>
          </article>

          <article
            className="v3-panel contact-block contact-block--reseller v3-reveal"
            style={{ '--stagger': 2 }}
          >
            <h3>{copy.reseller.title}</h3>
            <p>{copy.reseller.desc}</p>
            <div className="contact-block__cta">
              <a
                className="btn btn--primary"
                href={copy.reseller.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.reseller.cta}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
