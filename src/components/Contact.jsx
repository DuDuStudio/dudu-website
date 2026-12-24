import { ArrowUpRight } from 'lucide-react';
import ecosystem from '../data/ecosystem.json';
import { companyCopy } from '../data/companyContent';

const Contact = ({ lang = 'zh-TW' }) => {
  const copy = companyCopy[lang].contact;
  const { legalEntity } = ecosystem;
  const address = lang === 'en' ? legalEntity.addressEn : legalEntity.addressZh;

  return (
    <section className="sect" id="contact">
      <div className="sect__header">
        <h2>{copy.heading}</h2>
        <p className="sect__lead">{copy.lead}</p>
      </div>

      <div className="contact-grid">
        <article className="contact-block rv">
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
                <a href={`tel:${legalEntity.companyPhone.replace(/-/g, '')}`} className="num">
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

        <article className="contact-block contact-block--reseller rv">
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
  );
};

export default Contact;
