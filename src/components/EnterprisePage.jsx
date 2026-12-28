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
      <section
        className="ed-subhead"
        id="enterprise-top"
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
                href="#enterprise-contact"
                data-qa-primary-cta="true"
              >
                {en ? 'Direct Vendor Contact' : '查看原廠聯絡窗口'}
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="sect" id="enterprise-scope" data-chapter="true">
        <div className="sect__header">
          <div className="sect__header-main">
            <span className="ed-chapter-num">02 / SCOPE</span>
            <h2>{copy.capabilitiesHeading}</h2>
          </div>
          <p className="sect__lead">{copy.scopeLead}</p>
        </div>

        <ol className="ed-index-list">
          {copy.capabilities.map((item) => (
            <li className="ed-index-row" key={item.code}>
              <span className="ed-index-row__code">{item.code}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <span />
            </li>
          ))}
        </ol>
      </section>

      <section className="sect" id="enterprise-contact" data-chapter="true">
        <div className="sect__header">
          <div className="sect__header-main">
            <span className="ed-chapter-num">03 / CHANNELS</span>
            <h2>{copy.contactHeading}</h2>
          </div>
          <p className="sect__lead">{copy.contactLead}</p>
        </div>

        <div className="contact-grid">
          <article className="contact-block">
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

          <article className="contact-block">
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
