import { useContext } from 'react';
import { withWaitlistUtm, WaitlistUtmContext } from '../gigra/useWaitlistUtm.js';
import BrandMark from './BrandMark';
import ecosystem from '../data/ecosystem.json';
import { companyCopy, companyPathFor } from '../data/companyContent';

const SiteFooter = ({ lang = 'zh-TW' }) => {
  const utm = useContext(WaitlistUtmContext);
  const en = lang === 'en';
  const copy = companyCopy[lang].footer;
  const navCopy = companyCopy[lang].nav;
  const { legalEntity, tracks, footerEndorsement } = ecosystem;
  const year = new Date().getFullYear();
  const endorsement = (en ? footerEndorsement.en : footerEndorsement.zh).replace('{year}', String(year));
  const address = en ? legalEntity.addressEn : legalEntity.addressZh;
  const gigraHref = en ? '/en/gigra/' : '/gigra/';
  const researchHref = companyPathFor(lang, 'research');

  return (
    <footer className="footer">
      <div className="footer__in">
        <div className="footer__co">
          <BrandMark name="company" size={34} className="footer__mark" loading="lazy" />
          <p className="footer__id">
            <b>{legalEntity.nameEn}</b>
            <span className="mono">
              {legalEntity.nameZh} · {copy.taxPrefix} {legalEntity.taxId}
            </span>
            <span>{address}</span>
          </p>
        </div>

        <div className="footer__grp">
          <span>{copy.products}</span>
          <a href={researchHref}>{navCopy.research}</a>
          {!en && <a href="/enterprise/">{navCopy.enterprise}</a>}
          {tracks.devsec.sites.map((site) => (
            <a key={site.id} href={site.url} target="_blank" rel="noopener noreferrer">
              {site.name}
            </a>
          ))}
          <a href={withWaitlistUtm(gigraHref, utm)}>Gigra</a>
        </div>

        <div className="footer__grp">
          <span>{copy.contact}</span>
          <a href={`mailto:${legalEntity.legalEmail}`}>{legalEntity.legalEmail}</a>
          <a href={`tel:${legalEntity.companyPhone.replace(/-/g, '')}`} className="mono">
            {legalEntity.companyPhoneDisplay}
          </a>
          <a href={legalEntity.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>

        <div className="footer__grp">
          <span>{copy.legal}</span>
          <a href="/privacy.html">{copy.privacy}</a>
          <a href="/terms.html">{copy.terms}</a>
          <a href="/duduclaw/privacy/">{copy.duduclawPrivacy}</a>
        </div>

        <div className="footer__legal">
          <p>{endorsement}</p>
          <p className="footer__analytics">{copy.cookielessNote}</p>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
