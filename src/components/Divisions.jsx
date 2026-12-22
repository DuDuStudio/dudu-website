import { ArrowRight, ArrowUpRight, Check, Gamepad2 } from 'lucide-react';
import BrandMark from './BrandMark';
import { companyCopy } from '../data/companyContent';

const Divisions = ({ lang = 'zh-TW' }) => {
  const copy = companyCopy[lang].divisions;
  const { trackA, trackB, trackC } = copy;

  return (
    <section className="sect" id="divisions">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h2>{copy.heading}</h2>
      <p className="sect__lead">{copy.lead}</p>

      {/* Track A: AI Systems & Security */}
      <div className="track rv" id={trackA.id}>
        <div className="track__head">
          <p className="track__tag">{trackA.tag}</p>
          <h3>{trackA.title}</h3>
        </div>
        <div className="track__grid">
          <article className="div-card div-card--vettalon">
            <div className="div-card__head">
              <BrandMark name="vettalon" size={36} />
              <div>
                <h4>{trackA.vettalon.name}</h4>
                <p className="div-card__sub">{trackA.vettalon.subtitle}</p>
              </div>
            </div>
            <p className="div-card__desc">{trackA.vettalon.desc}</p>
            <dl className="div-card__tiers">
              {trackA.vettalon.tiers.map((tier) => (
                <div key={tier.label}>
                  <dt>{tier.label}</dt>
                  <dd className="mono">{tier.value}</dd>
                </div>
              ))}
            </dl>
            <div className="div-card__cta">
              <a
                className="btn btn--primary"
                href={trackA.vettalon.primaryHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.vettalon.primaryCta} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                className="btn btn--secondary"
                href={trackA.vettalon.secondaryHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.vettalon.secondaryCta} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="div-card div-card--duduclaw">
            <div className="div-card__head">
              <BrandMark name="duduclaw" size={36} />
              <div>
                <div className="div-card__title-row">
                  <h4>{trackA.duduclaw.name}</h4>
                  <span className="div-card__pill div-card__pill--amber">{trackA.duduclaw.osTag}</span>
                </div>
                <p className="div-card__sub">{trackA.duduclaw.subtitle}</p>
              </div>
            </div>
            <p className="div-card__desc">{trackA.duduclaw.desc}</p>
            <ul className="div-card__list">
              {trackA.duduclaw.points.map((point) => (
                <li key={point}>
                  <Check size={16} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="div-card__cta">
              <a
                className="btn btn--primary"
                href={trackA.duduclaw.vendorHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.duduclaw.vendorCta} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                className="btn btn--secondary"
                href={trackA.duduclaw.resellerHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.duduclaw.resellerCta} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                className="div-card__inline-link"
                href={trackA.duduclaw.osHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.duduclaw.osCta} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </div>

      {/* Track B: Creative Audio & Interactive */}
      <div className="track rv" id={trackB.id}>
        <div className="track__head">
          <p className="track__tag">{trackB.tag}</p>
          <h3>{trackB.title}</h3>
        </div>
        <div className="track__grid">
          <article className="div-card div-card--gigra">
            <div className="div-card__head">
              <span className="gigra-badge-mark" aria-hidden="true">
                <img src="/gigra/icon.svg?v=07a-console-20261213" alt="" width="36" height="36" />
              </span>
              <div>
                <div className="div-card__title-row">
                  <h4>{trackB.gigra.name}</h4>
                  <span className="div-card__pill div-card__pill--mint">{trackB.gigra.badge}</span>
                </div>
                <p className="div-card__sub">{trackB.gigra.subtitle}</p>
              </div>
            </div>
            <p className="div-card__desc">{trackB.gigra.desc}</p>
            <p className="div-card__note">{trackB.gigra.subEngine}</p>
            <div className="div-card__cta">
              <a className="btn btn--primary" href={trackB.gigra.href}>
                {trackB.gigra.cta} <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="div-card div-card--lab">
            <div className="div-card__head">
              <span className="lab-mark" aria-hidden="true">
                <Gamepad2 size={20} />
              </span>
              <div>
                <div className="div-card__title-row">
                  <h4>{trackB.games.name}</h4>
                  {trackB.games.badge && <span className="div-card__pill">{trackB.games.badge}</span>}
                </div>
                <p className="div-card__sub">{trackB.games.subtitle}</p>
              </div>
            </div>
            <p className="div-card__desc">{trackB.games.desc}</p>
            <p className="div-card__note">{trackB.games.note}</p>
          </article>
        </div>
      </div>

      {/* Track C: Enterprise Systems & AI Engineering Advisory (zh-TW primary home only) */}
      {trackC && (
        <div className="track rv" id={trackC.id}>
          <div className="track__head">
            <p className="track__tag">{trackC.tag}</p>
            <h3>{trackC.title}</h3>
          </div>
          <article className="div-card div-card--enterprise">
            <div className="enterprise-grid">
              <div>
                <p className="div-card__desc">{trackC.desc}</p>
                <div className="div-card__cta">
                  <a className="btn btn--secondary" href={trackC.href}>
                    {trackC.cta} <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
              <ul className="div-card__list">
                {trackC.points.map((point) => (
                  <li key={point}>
                    <Check size={16} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      )}
    </section>
  );
};

export default Divisions;
