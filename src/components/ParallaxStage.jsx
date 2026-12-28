import { useEffect, useRef, useState } from 'react';
import './ParallaxStage.css';

function computeClientParallaxMode() {
  if (typeof window === 'undefined') {
    return { ready: false, desktopParallax: false };
  }
  const queryReduced = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
  if (queryReduced) {
    return { ready: true, desktopParallax: false };
  }
  const mq = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
  return { ready: true, desktopParallax: mq.matches };
}

export default function ParallaxStage({
  id,
  className = '',
  sceneSrc,
  midSrc,
  nearSrc,
  mobileSrc,
  coverTitle,
  coverTitleClassName = '',
  children,
}) {
  const sectionRef = useRef(null);
  const sceneRef = useRef(null);
  const titleRef = useRef(null);
  const midRef = useRef(null);
  const nearRef = useRef(null);
  const [mode, setMode] = useState(computeClientParallaxMode);
  const { ready, desktopParallax } = mode;

  useEffect(() => {
    const queryReduced = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    if (queryReduced) {
      setMode({ ready: true, desktopParallax: false });
      return undefined;
    }

    const mq = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setMode({ ready: true, desktopParallax: mq.matches });
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!desktopParallax || !section || typeof KeyframeEffect === 'undefined') return undefined;

    const animations = [sceneRef, titleRef, midRef, nearRef].map(({ current }) => {
      if (!current) return null;
      const effect = new KeyframeEffect(current, [], { fill: 'both', duration: 1 });
      const animation = new Animation(effect, document.timeline);
      animation.currentTime = 0;
      return animation;
    });
    const updateLayer = (index, properties) => {
      animations[index]?.effect.setKeyframes([properties, properties]);
    };

    const pointerFine = window.matchMedia('(pointer: fine)').matches;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let rafId = 0;

    const applyTransforms = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, rect.height);
      const progress = Math.min(1, Math.max(0, -rect.top / total));

      pointerX += (targetX - pointerX) * 0.14;
      pointerY += (targetY - pointerY) * 0.14;

      if (sceneRef.current) {
        const sx = pointerX * -6;
        const sy = progress * 26 + pointerY * -4;
        updateLayer(0, { transform: `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) scale(1.06)` });
      }

      if (titleRef.current) {
        const tx = pointerX * -12;
        const ty = progress * -34 + pointerY * -5;
        const fade = Math.max(0.25, 1 - progress * 0.85);
        updateLayer(1, {
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`,
          opacity: fade.toFixed(3),
        });
      }

      if (midRef.current) {
        const mx = Math.max(-4, pointerX * 10);
        const my = Math.max(-24, progress * -22 + pointerY * 5);
        updateLayer(2, { transform: `translate3d(${mx.toFixed(2)}px, ${my.toFixed(2)}px, 0) scale(1.04)` });
      }

      if (nearRef.current) {
        const nx = Math.max(-2, pointerX * 18);
        const ny = Math.max(-36, progress * -40 + pointerY * 8);
        updateLayer(3, { transform: `translate3d(${nx.toFixed(2)}px, ${ny.toFixed(2)}px, 0) scale(1.05)` });
      }

      if (Math.abs(targetX - pointerX) > 0.002 || Math.abs(targetY - pointerY) > 0.002) {
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(applyTransforms);
    };

    const onPointerMove = (event) => {
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      schedule();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    if (pointerFine) {
      section.addEventListener('pointermove', onPointerMove, { passive: true });
      section.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      animations.forEach((animation) => animation?.cancel());
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (pointerFine) {
        section.removeEventListener('pointermove', onPointerMove);
        section.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [desktopParallax]);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`px-hero ${className}`.trim()}
      data-qa-hero="true"
    >
      <div className="px-stage">
        {!ready && (
          <noscript>
            <img
              className="px-layer px-layer--scene"
              src={mobileSrc}
              alt=""
              width="768"
              height="432"
            />
          </noscript>
        )}

        {ready && desktopParallax && (
          <img
            ref={sceneRef}
            className="px-layer px-layer--scene"
            src={sceneSrc}
            alt=""
            width="3840"
            height="2160"
            fetchPriority="high"
            aria-hidden="true"
          />
        )}

        {ready && !desktopParallax && (
          <img
            ref={sceneRef}
            className="px-layer px-layer--scene"
            src={mobileSrc}
            alt=""
            width="768"
            height="432"
            fetchPriority="high"
            aria-hidden="true"
          />
        )}

        {coverTitle && (
          <div
            ref={titleRef}
            className={`px-cover-wrap ${coverTitleClassName}`.trim()}
          >
            <span className="cover-title">{coverTitle}</span>
          </div>
        )}

        {ready && desktopParallax && (
          <>
            <img
              ref={midRef}
              className="px-layer px-layer--mid"
              src={midSrc}
              alt=""
              width="3840"
              height="2160"
              aria-hidden="true"
            />
            <img
              ref={nearRef}
              className="px-layer px-layer--near"
              src={nearSrc}
              alt=""
              width="3840"
              height="2160"
              aria-hidden="true"
            />
          </>
        )}
      </div>

      <div className="px-content">{children}</div>
    </section>
  );
}
