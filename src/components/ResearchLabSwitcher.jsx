import { trackWaitlistCta } from '../gigra/waitlistAnalytics.js';
import { useContext } from 'react';
import { withWaitlistUtm, WaitlistUtmContext } from '../gigra/useWaitlistUtm.js';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  AudioLines,
  Compass,
} from 'lucide-react';
import { companyCopy } from '../data/companyContent';

const WAVE_BARS_DRY = [34, 62, 48, 82, 54, 72, 40, 88, 60, 44, 76, 52, 68, 38, 84, 58, 46, 70, 50, 42];
const WAVE_BARS_AI = [26, 48, 70, 62, 86, 58, 78, 46, 92, 66, 54, 80, 62, 74, 48, 88, 64, 52, 72, 44];

function VettalonPreview({ preview }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [scanRun, setScanRun] = useState(0);
  const activeFinding = preview.findings[selectedIdx] || preview.findings[0];

  return (
    <div className="lab-console" data-preview="vettalon">
      <div className="lab-console__bar">
        <span className="lab-console__title mono">
          <Terminal size={14} aria-hidden="true" />
          {preview.statusText}
        </span>
        <button
          type="button"
          className="lab-console__action mono"
          onClick={() => setScanRun((n) => n + 1)}
        >
          <RotateCcw size={13} aria-hidden="true" />
          {preview.replayLabel}
        </button>
      </div>

      <div className="lab-console__cmd mono">
        <span className="lab-console__prompt">$</span> {preview.command}
      </div>

      <p className="lab-console__hint">{preview.hint}</p>

      <ul className="lab-findings" key={scanRun}>
        {preview.findings.map((finding, idx) => {
          const active = idx === selectedIdx;
          return (
            <li key={finding.rule}>
              <button
                type="button"
                className={`lab-finding${active ? ' is-selected' : ''}`}
                aria-pressed={active}
                onClick={() => setSelectedIdx(idx)}
              >
                <span className={`lab-sev lab-sev--${finding.severity.toLowerCase()} mono`}>
                  {finding.rule}
                </span>
                <span className="lab-finding__target mono">{finding.target}</span>
                <span className="lab-finding__summary">{finding.summary}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="lab-fix mono" role="status" aria-live="polite">
        <span className="lab-fix__tag">FIX [{activeFinding.rule}]</span>
        <span className="lab-fix__text">{activeFinding.fix}</span>
      </div>
    </div>
  );
}

function DuDuClawPreview({ preview }) {
  const [decision, setDecision] = useState('pending');
  const [interacted, setInteracted] = useState(false);
  const resetBtnRef = useRef(null);
  const approveBtnRef = useRef(null);

  useEffect(() => {
    if (!interacted) return;
    if (decision === 'pending') {
      approveBtnRef.current?.focus();
    } else {
      resetBtnRef.current?.focus();
    }
  }, [decision, interacted]);

  const applyDecision = (next) => {
    setInteracted(true);
    setDecision(next);
  };

  return (
    <div className="lab-console" data-preview="duduclaw">
      <div className="lab-console__bar">
        <span className="lab-console__title mono">
          <ShieldCheck size={14} aria-hidden="true" />
          {preview.header}
        </span>
        {decision !== 'pending' && (
          <button
            ref={resetBtnRef}
            type="button"
            className="lab-console__action mono"
            data-testid="duduclaw-reset-btn"
            onClick={() => applyDecision('pending')}
          >
            <RotateCcw size={13} aria-hidden="true" />
            {preview.resetBtn}
          </button>
        )}
      </div>

      <ol className="lab-gates">
        {preview.stages.map((stage) => {
          const isAsk = stage.id === 'ask';
          const stateClass = isAsk ? ` is-${decision}` : '';
          return (
            <li key={stage.id} className={`lab-gate lab-gate--${stage.id}${stateClass}`}>
              <span className="lab-gate__badge mono">
                {isAsk && decision === 'approved'
                  ? 'ONCE'
                  : isAsk && decision === 'denied'
                    ? 'DENIED'
                    : stage.badge}
              </span>
              <div className="lab-gate__body">
                <strong className="mono">{stage.action}</strong>
                <span>{stage.detail}</span>
              </div>
              {isAsk && decision === 'pending' && (
                <div className="lab-gate__controls">
                  <button
                    ref={approveBtnRef}
                    type="button"
                    className="lab-gate__btn lab-gate__btn--approve"
                    onClick={() => applyDecision('approved')}
                  >
                    {preview.approveBtn}
                  </button>
                  <button
                    type="button"
                    className="lab-gate__btn lab-gate__btn--deny"
                    onClick={() => applyDecision('denied')}
                  >
                    {preview.denyBtn}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="lab-fix mono" role="status" aria-live="polite">
        {decision === 'approved' ? (
          <>
            <CheckCircle2 size={15} aria-hidden="true" className="lab-icon--amber" />
            <span>{preview.approvedText}</span>
          </>
        ) : decision === 'denied' ? (
          <>
            <ShieldAlert size={15} aria-hidden="true" className="lab-icon--danger" />
            <span>{preview.deniedText}</span>
          </>
        ) : (
          <span>{preview.idleText}</span>
        )}
      </div>
    </div>
  );
}

function GigraPreview({ preview }) {
  const [trackMode, setTrackMode] = useState('candidate');
  const bars = trackMode === 'dry' ? WAVE_BARS_DRY : WAVE_BARS_AI;

  return (
    <div className="lab-console lab-console--gigra" data-preview="gigra">
      <div className="lab-console__bar">
        <span className="lab-console__title mono">
          <AudioLines size={14} aria-hidden="true" />
          {preview.header}
        </span>
      </div>

      <div className="lab-mode-switch" role="group" aria-label={preview.header}>
        <button
          type="button"
          className={`lab-mode-btn${trackMode === 'dry' ? ' is-active' : ''}`}
          aria-pressed={trackMode === 'dry'}
          onClick={() => setTrackMode('dry')}
        >
          {preview.modeDry}
        </button>
        <button
          type="button"
          className={`lab-mode-btn${trackMode === 'candidate' ? ' is-active' : ''}`}
          aria-pressed={trackMode === 'candidate'}
          onClick={() => setTrackMode('candidate')}
        >
          {preview.modeCandidate}
        </button>
      </div>

      <div className={`lab-scope lab-scope--${trackMode}`} aria-hidden="true">
        <svg viewBox="0 0 400 100" className="lab-wave-svg" preserveAspectRatio="none">
          <line x1="0" y1="50" x2="400" y2="50" className="lab-wave-axis" />
          {bars.map((height, idx) => {
            const x = idx * 20 + 6;
            const y = 50 - height / 2;
            return (
              <rect
                key={idx}
                x={x}
                y={y}
                width="8"
                height={height}
                rx="1"
                className="lab-wave-bar"
              />
            );
          })}
        </svg>
      </div>

      <div className="lab-fix mono" role="status" aria-live="polite">
        <span className="lab-fix__tag">{trackMode === 'dry' ? 'CH 01' : 'CANDIDATE'}</span>
        <span className="lab-fix__text">
          {trackMode === 'dry' ? preview.dryNote : preview.candidateNote}
        </span>
      </div>
      <p className="lab-console__footnote mono">{preview.footnote}</p>
    </div>
  );
}

function GamesPreview({ preview }) {
  const [realm, setRealm] = useState('fog');

  return (
    <div className="lab-console lab-console--games" data-preview="games">
      <div className="lab-console__bar">
        <span className="lab-console__title mono">
          <Compass size={14} aria-hidden="true" />
          {preview.header}
        </span>
      </div>

      <div className="lab-mode-switch" role="group" aria-label={preview.header}>
        <button
          type="button"
          className={`lab-mode-btn${realm === 'day' ? ' is-active' : ''}`}
          aria-pressed={realm === 'day'}
          onClick={() => setRealm('day')}
        >
          {preview.realmDay}
        </button>
        <button
          type="button"
          className={`lab-mode-btn${realm === 'fog' ? ' is-active' : ''}`}
          aria-pressed={realm === 'fog'}
          onClick={() => setRealm('fog')}
        >
          {preview.realmFog}
        </button>
      </div>

      <div className={`lab-realm-map lab-realm-map--${realm}`} aria-hidden="true">
        <svg viewBox="0 0 400 104" className="lab-contour-svg">
          <path d="M0 78 Q95 56 190 70 T400 62" className="lab-contour-line" />
          <path d="M0 58 Q110 34 220 52 T400 44" className="lab-contour-line lab-contour-line--mid" />
          <path d="M0 36 Q130 16 250 32 T400 22" className="lab-contour-line lab-contour-line--top" />
          <circle cx="118" cy="54" r="4" className="lab-contour-node" />
          <circle cx="282" cy="40" r="4" className="lab-contour-node lab-contour-node--alt" />
        </svg>
      </div>

      <div className="lab-fix" role="status" aria-live="polite">
        <span className="lab-fix__tag mono">{realm === 'day' ? 'DAYLIGHT' : 'SPIRIT FOG'}</span>
        <span className="lab-fix__text">{realm === 'day' ? preview.dayDesc : preview.fogDesc}</span>
      </div>
      <p className="lab-console__footnote mono">{preview.status}</p>
    </div>
  );
}

export default function ResearchLabSwitcher({ lang = 'zh-TW' }) {
  const utm = useContext(WaitlistUtmContext);
  const en = lang === 'en';
  const copy = companyCopy[lang].labSwitcher;
  const [activeId, setActiveId] = useState(copy.lines[0].id);

  const handleKeyDown = (event, idx) => {
    const len = copy.lines.length;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = copy.lines[(idx + 1) % len];
      setActiveId(next.id);
      document.getElementById(`lab-tab-${next.id}`)?.focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = copy.lines[(idx - 1 + len) % len];
      setActiveId(prev.id);
      document.getElementById(`lab-tab-${prev.id}`)?.focus();
    }
  };

  return (
    <section
      className="sect"
      id="lab-switcher"
      data-chapter="true"
      data-testid="research-lab-switcher"
    >
      <div className="sect__header">
        <div className="sect__header-main">
          <span className="ed-chapter-num">03 / INTERACTIVE DEMO</span>
          <h2>{copy.heading}</h2>
        </div>
        <p className="sect__lead">{copy.lead}</p>
      </div>

      <div className="lab-shell">
        <div className="lab-tabs" role="tablist" aria-label={copy.tablistLabel}>
          {copy.lines.map((line, idx) => {
            const selected = line.id === activeId;
            return (
              <button
                key={line.id}
                id={`lab-tab-${line.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`lab-panel-${line.id}`}
                tabIndex={selected ? 0 : -1}
                data-lab-tab={line.id}
                className={`lab-tab lab-tab--${line.tone}${selected ? ' is-active' : ''}`}
                onClick={() => setActiveId(line.id)}
                onKeyDown={(event) => handleKeyDown(event, idx)}
              >
                <span className="lab-tab__top">
                  <span className="lab-tab__name">{line.name}</span>
                  <span className="lab-tab__ver mono">{line.version}</span>
                </span>
                <span className="lab-tab__tag">{line.tag}</span>
              </button>
            );
          })}
        </div>

        {/* Render all 4 panels so every tab aria-controls IDREF always resolves to an existing DOM panel. */}
        {copy.lines.map((line) => {
          const isActive = line.id === activeId;
          return (
            <div
              key={line.id}
              id={`lab-panel-${line.id}`}
              role="tabpanel"
              aria-labelledby={`lab-tab-${line.id}`}
              hidden={!isActive}
              className="lab-stage"
              data-active-line={isActive ? line.id : undefined}
            >
              <div className="lab-info">
                <div className="lab-info__meta mono">
                  <span className={`lab-dot lab-dot--${line.tone}`} aria-hidden="true" />
                  <span>{line.tag}</span>
                  <span>·</span>
                  <span>{line.version}</span>
                </div>
                <h3>{line.name}</h3>
                <p className="lab-info__desc">{line.oneLiner}</p>
                <p className="lab-info__demo-note">
                  {en
                    ? 'Client-side demo · deterministic browser preview, no external requests'
                    : '前端示意 · 純瀏覽器互動預覽，不發送外部請求'}
                </p>

                <div className="lab-info__actions">
                  <a
                    className="btn btn--primary"
                    href={withWaitlistUtm(line.primaryHref, utm)}
                    target={line.external ? '_blank' : undefined}
                    rel={line.external ? 'noopener noreferrer' : undefined}
                  >
                    {line.primaryCta}
                    {line.external ? (
                      <ArrowUpRight size={15} aria-hidden="true" />
                    ) : (
                      <ArrowRight size={15} aria-hidden="true" />
                    )}
                  </a>
                  {line.secondaryCta && line.secondaryHref && (
                    <a
                      className="inline-link"
                      href={withWaitlistUtm(line.secondaryHref, utm)}
                      onClick={line.id === 'gigra' ? () => trackWaitlistCta(lang, 'research_lab') : undefined}
                      target={line.secondaryHref.startsWith('http') ? '_blank' : undefined}
                      rel={line.secondaryHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                    >
                      {line.secondaryCta}
                      {line.secondaryHref.startsWith('http') ? (
                        <ArrowUpRight size={14} aria-hidden="true" />
                      ) : (
                        <ArrowRight size={14} aria-hidden="true" />
                      )}
                    </a>
                  )}
                  {line.tertiaryCta && line.tertiaryHref && (
                    <a
                      className="inline-link"
                      href={line.tertiaryHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {line.tertiaryCta}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              <div className="lab-preview-wrap">
                {line.id === 'vettalon' && <VettalonPreview preview={line.preview} />}
                {line.id === 'duduclaw' && <DuDuClawPreview preview={line.preview} />}
                {line.id === 'gigra' && <GigraPreview preview={line.preview} />}
                {line.id === 'games' && <GamesPreview preview={line.preview} />}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
