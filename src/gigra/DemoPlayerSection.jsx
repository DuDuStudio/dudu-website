import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { DEMO_PAIRS } from './demosData';

function formatTime(seconds) {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function clampTime(target, duration) {
  if (!Number.isFinite(target) || target <= 0) return 0;
  if (!Number.isFinite(duration) || duration <= 0) return target;
  return Math.min(target, Math.max(0, duration - 0.05));
}

function DemoCard({ demo, lang, isActiveCard, activeCardRef, onActivate }) {
  const en = lang === 'en';
  const copy = demo.copy[lang];
  const [mode, setMode] = useState('after');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [durations, setDurations] = useState({
    before: demo.before.durationSeconds,
    after: demo.after.durationSeconds,
  });

  const beforeAudioRef = useRef(null);
  const afterAudioRef = useRef(null);
  const modeRef = useRef(mode);
  const isPlayingRef = useRef(false);
  const waveRef = useRef(null);
  const playbackSeqRef = useRef(0);
  const pendingMetadataRef = useRef(null);
  const mountedRef = useRef(true);

  modeRef.current = mode;

  const setPlayingIntent = useCallback((nextPlaying) => {
    isPlayingRef.current = nextPlaying;
    setIsPlaying(nextPlaying);
  }, []);

  const getAudio = useCallback(
    (which) => (which === 'before' ? beforeAudioRef.current : afterAudioRef.current),
    [],
  );

  const clearPendingMetadata = useCallback(() => {
    const pending = pendingMetadataRef.current;
    if (!pending) return;
    pending.audio.removeEventListener('loadedmetadata', pending.listener);
    pendingMetadataRef.current = null;
  }, []);

  const isCurrentPlayback = useCallback(
    (seq, expectedMode) =>
      mountedRef.current &&
      playbackSeqRef.current === seq &&
      modeRef.current === expectedMode &&
      activeCardRef.current === demo.id &&
      isPlayingRef.current,
    [activeCardRef, demo.id],
  );

  // Stop this card and invalidate in-flight playback whenever another card becomes active.
  useEffect(() => {
    if (isActiveCard) return;
    playbackSeqRef.current += 1;
    clearPendingMetadata();
    const b = beforeAudioRef.current;
    const a = afterAudioRef.current;
    if (b && !b.paused) b.pause();
    if (a && !a.paused) a.pause();
    setPlayingIntent(false);
  }, [isActiveCard, clearPendingMetadata, setPlayingIntent]);

  // Smooth progress updates while playing.
  useEffect(() => {
    if (!isPlaying) return undefined;
    let frameId = 0;
    const tick = () => {
      const audio = getAudio(modeRef.current);
      if (audio && !audio.paused) setCurrentTime(audio.currentTime || 0);
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, getAudio]);

  // Invalidate pending requests, remove metadata listeners, and pause audio on unmount.
  useEffect(() => {
    mountedRef.current = true;
    const b = beforeAudioRef.current;
    const a = afterAudioRef.current;
    return () => {
      mountedRef.current = false;
      isPlayingRef.current = false;
      playbackSeqRef.current += 1;
      clearPendingMetadata();
      b?.pause();
      a?.pause();
    };
  }, [clearPendingMetadata]);

  const activeDuration = durations[mode] || demo[mode].durationSeconds;
  const progress = activeDuration > 0 ? Math.min(1, Math.max(0, currentTime / activeDuration)) : 0;
  const bars = demo[mode].waveformBars;

  const handleLoadedMetadata = (which) => (event) => {
    const dur = event.currentTarget.duration;
    if (Number.isFinite(dur) && dur > 0) {
      setDurations((prev) => ({ ...prev, [which]: dur }));
    }
  };

  const handleTimeUpdate = (which) => (event) => {
    if (modeRef.current !== which) return;
    setCurrentTime(event.currentTarget.currentTime || 0);
  };

  const handleEnded = (which) => () => {
    if (modeRef.current !== which) return;
    playbackSeqRef.current += 1;
    setPlayingIntent(false);
    setCurrentTime(0);
  };

  const handleTogglePlay = () => {
    const targetMode = modeRef.current;
    const audio = getAudio(targetMode);
    if (!audio) return;

    const currentlyIntended = isPlayingRef.current && activeCardRef.current === demo.id;
    const seq = ++playbackSeqRef.current;
    clearPendingMetadata();

    if (currentlyIntended) {
      beforeAudioRef.current?.pause();
      afterAudioRef.current?.pause();
      setPlayingIntent(false);
      return;
    }

    if (audio.ended || (Number.isFinite(audio.duration) && audio.currentTime >= audio.duration - 0.05)) {
      audio.currentTime = 0;
      setCurrentTime(0);
    }

    onActivate(demo.id);
    setPlayingIntent(true);
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (!isCurrentPlayback(seq, targetMode)) {
            audio.pause();
            return;
          }
          setPlayingIntent(true);
        })
        .catch(() => {
          if (!mountedRef.current || playbackSeqRef.current !== seq) return;
          setPlayingIntent(false);
        });
    } else if (!isCurrentPlayback(seq, targetMode)) {
      audio.pause();
    }
  };

  const handleSwitchMode = (nextMode) => {
    const prevMode = modeRef.current;
    if (nextMode === prevMode) return;

    const shouldResume = isPlayingRef.current && activeCardRef.current === demo.id;
    const seq = ++playbackSeqRef.current;
    clearPendingMetadata();

    const prevAudio = getAudio(prevMode);
    const nextAudio = getAudio(nextMode);
    const prevTime =
      prevAudio && !prevAudio.paused && Number.isFinite(prevAudio.currentTime)
        ? prevAudio.currentTime
        : currentTime;

    prevAudio?.pause();
    modeRef.current = nextMode;
    setMode(nextMode);

    if (!nextAudio) {
      setPlayingIntent(false);
      return;
    }

    setPlayingIntent(shouldResume);

    const applySeekAndResume = () => {
      if (!mountedRef.current || playbackSeqRef.current !== seq || modeRef.current !== nextMode) {
        nextAudio.pause();
        return;
      }

      const nextDur =
        Number.isFinite(nextAudio.duration) && nextAudio.duration > 0
          ? nextAudio.duration
          : durations[nextMode] || demo[nextMode].durationSeconds;
      const syncedTime = clampTime(prevTime, nextDur);

      try {
        nextAudio.currentTime = syncedTime;
      } catch {
        // Ignore seek errors when metadata is not yet ready.
      }
      setCurrentTime(syncedTime);

      if (!shouldResume) {
        setPlayingIntent(false);
        return;
      }

      if (!isCurrentPlayback(seq, nextMode)) {
        nextAudio.pause();
        return;
      }

      onActivate(demo.id);
      const playPromise = nextAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!isCurrentPlayback(seq, nextMode)) {
              nextAudio.pause();
              return;
            }
            setPlayingIntent(true);
          })
          .catch(() => {
            if (!mountedRef.current || playbackSeqRef.current !== seq) return;
            setPlayingIntent(false);
          });
      } else if (!isCurrentPlayback(seq, nextMode)) {
        nextAudio.pause();
      }
    };

    if (nextAudio.readyState >= 1) {
      applySeekAndResume();
    } else {
      const listener = () => {
        if (pendingMetadataRef.current?.listener === listener) {
          pendingMetadataRef.current = null;
        }
        applySeekAndResume();
      };
      pendingMetadataRef.current = { audio: nextAudio, listener };
      nextAudio.addEventListener('loadedmetadata', listener, { once: true });
      nextAudio.load();
    }
  };

  const seekToSeconds = (targetSeconds) => {
    const audio = getAudio(modeRef.current);
    const maxDur =
      audio && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : activeDuration;
    const clamped = Math.min(Math.max(0, targetSeconds), maxDur);
    if (audio) {
      try {
        audio.currentTime = clamped;
      } catch {
        // Ignore seek errors before metadata loads.
      }
    }
    setCurrentTime(clamped);
  };

  const handleWaveClick = (event) => {
    const container = waveRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    seekToSeconds(ratio * activeDuration);
  };

  const handleWaveKeyDown = (event) => {
    const step = activeDuration <= 8 ? 0.5 : 1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      seekToSeconds(currentTime + step);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      seekToSeconds(currentTime - step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      seekToSeconds(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      seekToSeconds(activeDuration);
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      handleTogglePlay();
    }
  };

  const hasProgress = currentTime > 0.02 || isPlaying;

  return (
    <article className="gx-demo-block" data-demo-id={demo.id} data-demo-mode={mode}>
      <div className="gx-demo-head">
        <span className="gx-demo-engine">{demo.engine}</span>
        <span className="gx-demo-duration num">{copy.durationBadge}</span>
      </div>

      <h3>{copy.title}</h3>

      <div className="gx-demo-controls">
        <button
          type="button"
          className={`gx-demo-play${isPlaying ? ' is-playing' : ''}${mode === 'after' ? ' is-ai' : ''}`}
          aria-label={
            isPlaying
              ? en
                ? `Pause ${copy.title}`
                : `暫停 ${copy.title}`
              : en
                ? `Play ${copy.title}`
                : `播放 ${copy.title}`
          }
          aria-pressed={isPlaying}
          onClick={handleTogglePlay}
        >
          {isPlaying ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
        </button>

        <div className="gx-demo-toggle" role="group" aria-label={en ? 'Before and After toggle' : 'Before 與 After 切換'}>
          <button
            type="button"
            className={mode === 'before' ? 'is-active' : ''}
            aria-pressed={mode === 'before'}
            onClick={() => handleSwitchMode('before')}
          >
            Before
          </button>
          <button
            type="button"
            className={mode === 'after' ? 'is-active is-ai' : ''}
            aria-pressed={mode === 'after'}
            onClick={() => handleSwitchMode('after')}
          >
            After (AI)
          </button>
        </div>

        <span className="gx-demo-time num" aria-live="off">
          {formatTime(currentTime)} / {formatTime(activeDuration)}
        </span>
      </div>

      <div
        ref={waveRef}
        className={`gx-wave${mode === 'after' ? ' is-after' : ''}${hasProgress ? ' has-progress' : ''}`}
        role="slider"
        tabIndex={0}
        aria-label={en ? `${copy.title} playback position` : `${copy.title} 播放進度`}
        aria-valuemin={0}
        aria-valuemax={Math.round(activeDuration * 10) / 10}
        aria-valuenow={Math.round(currentTime * 10) / 10}
        aria-valuetext={`${formatTime(currentTime)} / ${formatTime(activeDuration)}`}
        onClick={handleWaveClick}
        onKeyDown={handleWaveKeyDown}
      >
        <svg className="gx-wave-geometry" viewBox={`0 0 ${bars.length * 6} 100`} preserveAspectRatio="none" aria-hidden="true">
          {bars.map((amplitude, idx) => {
            const barStart = idx / bars.length;
            const barEnd = (idx + 1) / bars.length;
            const isPlayed = hasProgress && progress >= barEnd;
            const isCurrent = hasProgress && progress >= barStart && progress < barEnd;
            const isSilent = amplitude <= 0.001;
            const height = isSilent ? 8 : Math.max(12, Math.round(amplitude * 100));
            return (
              <rect
                key={idx}
                className={`gx-wave-bar${isPlayed ? ' is-played' : ''}${isCurrent ? ' is-current' : ''}${isSilent ? ' is-silent' : ''}`}
                x={idx * 6 + 1}
                y={(100 - height) / 2}
                width="4"
                height={height}
                rx="1"
              />
            );
          })}
        </svg>
      </div>

      <audio
        ref={beforeAudioRef}
        preload="none"
        data-demo-track="before"
        onLoadedMetadata={handleLoadedMetadata('before')}
        onTimeUpdate={handleTimeUpdate('before')}
        onEnded={handleEnded('before')}
      >
        {demo.before.sources.map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </audio>

      <audio
        ref={afterAudioRef}
        preload="none"
        data-demo-track="after"
        onLoadedMetadata={handleLoadedMetadata('after')}
        onTimeUpdate={handleTimeUpdate('after')}
        onEnded={handleEnded('after')}
      >
        {demo.after.sources.map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </audio>

      <p className="gx-demo-meta">
        <strong>{mode === 'after' ? copy.afterLabel : copy.beforeLabel}</strong>
        {': '}
        {mode === 'after' ? copy.afterNote : copy.beforeNote}
      </p>

      {copy.loudnessNotice && (
        <p className="gx-demo-loudness">
          <Volume2 size={14} aria-hidden="true" />
          <span>{copy.loudnessNotice}</span>
        </p>
      )}

      <p className="gx-demo-status num">{copy.metaLine}</p>
    </article>
  );
}

export function DemosSection({ lang }) {
  const en = lang === 'en';
  const [activeCardId, setActiveCardId] = useState(null);
  const activeCardRef = useRef(null);
  const readyDemos = DEMO_PAIRS.filter((demo) => demo.status === 'ready_offline' && demo.after !== null);

  const handleActivate = useCallback((cardId) => {
    activeCardRef.current = cardId;
    setActiveCardId(cardId);
  }, []);

  return (
    <section className="gx-section gx-muted-bg" id="demos">
      <div className="gx-container">
        <h2>{en ? 'Real A/B engine captures (0.4 private testing)' : 'A/B 真實引擎實錄試聽'}</h2>
        <p className="gx-lead">
          {en
            ? 'Every cloud AI render drops onto a muted candidate track for side-by-side auditioning. Listen to two verbatim captures from Gigra 0.4 engines below, with zero external commercial mastering, and toggle Before and After while playing.'
            : '所有雲端 AI 結果都會以靜音候選軌進入時間軸供你 A/B 對照試聽。以下 2 組為 Gigra 0.4 引擎原始實錄，零外部商業母帶後製，播放中可直接切換 Before 與 After 同步比對。'}
        </p>
        <div className="gx-grid gx-two gx-demos-grid">
          {readyDemos.map((demo) => (
            <DemoCard
              key={demo.id}
              demo={demo}
              lang={lang}
              isActiveCard={activeCardId === demo.id}
              activeCardRef={activeCardRef}
              onActivate={handleActivate}
            />
          ))}
        </div>
        <p className="gx-demos-footnote">
          {en
            ? 'SoulX vocal.retake (partial vocal retake) audio demo is in preparation and will be published after recording review.'
            : 'SoulX vocal.retake（局部重唱）實錄範例籌備中，待補錄驗收後上架。'}
        </p>
      </div>
    </section>
  );
}
