import { ArrowRight, ArrowUpRight, Check, Gamepad2 } from 'lucide-react';
import BrandMark from './BrandMark';
import PlanBArchitectureSvg from './PlanBArchitectureSvg';
import { companyCopy } from '../data/companyContent';

const Divisions = ({ lang = 'zh-TW' }) => {
  const copy = companyCopy[lang].divisions;
  const { trackA, trackB, trackC } = copy;

  return (
    <section className="sect" id="divisions">
      <div className="sect__header">
        <h2>{copy.heading}</h2>
        <p className="sect__lead">{copy.lead}</p>
      </div>

      <PlanBArchitectureSvg lang={lang} />

      {/* Track A: AI Systems & Security */}
      <div className="track rv" id={trackA.id}>
        <div className="track__head">
          <h3>{trackA.title}</h3>
          <p className="track__summary">{trackA.summary}</p>
        </div>

        <div className="track__grid">
          <article className="div-item div-item--vettalon">
            <div className="div-item__head">
              <BrandMark name="vettalon" size={36} loading="lazy" />
              <div>
                <h4>{trackA.vettalon.name}</h4>
                <p className="div-item__sub">{trackA.vettalon.subtitle}</p>
              </div>
            </div>
            <p className="div-item__desc">{trackA.vettalon.desc}</p>
            <dl className="div-item__specs">
              {trackA.vettalon.tiers.map((tier) => (
                <div key={tier.label}>
                  <dt>{tier.label}</dt>
                  <dd className="num">{tier.value}</dd>
                </div>
              ))}
            </dl>
            <div className="div-item__actions">
              <a
                className="btn btn--primary"
                href={trackA.vettalon.primaryHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.vettalon.primaryCta}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                className="inline-link"
                href={trackA.vettalon.secondaryHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.vettalon.secondaryCta}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="div-item div-item--duduclaw">
            <div className="div-item__head">
              <BrandMark name="duduclaw" size={36} loading="lazy" />
              <div>
                <h4>{trackA.duduclaw.name}</h4>
                <p className="div-item__sub">{trackA.duduclaw.subtitle}</p>
              </div>
            </div>
            <p className="div-item__desc">{trackA.duduclaw.desc}</p>
            <ul className="div-item__list">
              {trackA.duduclaw.points.map((point) => (
                <li key={point}>
                  <Check size={16} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="div-item__actions">
              <a
                className="btn btn--primary"
                href={trackA.duduclaw.vendorHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.duduclaw.vendorCta}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                className="inline-link"
                href={trackA.duduclaw.osHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.duduclaw.osCta}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a
                className="inline-link inline-link--amber"
                href={trackA.duduclaw.resellerHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackA.duduclaw.resellerCta}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </div>

      {/* Track B: Creative Audio & Interactive */}
      <div className="track rv" id={trackB.id}>
        <div className="track__head">
          <h3>{trackB.title}</h3>
          <p className="track__summary">{trackB.summary}</p>
        </div>

        <div className="track__grid">
          <article className="div-item div-item--gigra">
            <div className="div-item__head">
              <span className="gigra-badge-mark" aria-hidden="true">
                <img
                  src="/gigra/icon.svg?v=07a-console-20261222"
                  alt=""
                  width="36"
                  height="36"
                  loading="lazy"
                />
              </span>
              <div>
                <h4>{trackB.gigra.name}</h4>
                <p className="div-item__sub">{trackB.gigra.subtitle}</p>
              </div>
            </div>
            <p className="div-item__desc">{trackB.gigra.desc}</p>
            <p className="div-item__meta">{trackB.gigra.statusNote}</p>
            <p className="div-item__meta">{trackB.gigra.subEngine}</p>
            <div className="div-item__actions">
              <a className="btn btn--primary" href={trackB.gigra.href}>
                {trackB.gigra.cta}
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="div-item div-item--lab">
            <div className="div-item__head">
              <span className="lab-mark" aria-hidden="true">
                <Gamepad2 size={20} />
              </span>
              <div>
                <h4>{trackB.games.name}</h4>
                <p className="div-item__sub">{trackB.games.subtitle}</p>
              </div>
            </div>
            <p className="div-item__desc">{trackB.games.desc}</p>
            <p className="div-item__meta">{trackB.games.note}</p>
          </article>
        </div>
      </div>

      {/* Track C: Enterprise Systems & AI Engineering Advisory (zh-TW primary home only) */}
      {trackC && (
        <div className="track rv" id={trackC.id}>
          <div className="track__head">
            <h3>{trackC.title}</h3>
            <p className="track__summary">{trackC.summary}</p>
          </div>
          <article className="div-item div-item--enterprise">
            <div className="enterprise-grid">
              <div>
                <p className="div-item__desc">{trackC.desc}</p>
                <div className="div-item__actions">
                  <a className="btn btn--primary" href={trackC.href}>
                    {trackC.cta}
                    <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
              <ul className="div-item__list">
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
