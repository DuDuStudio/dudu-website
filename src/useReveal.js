import { useEffect } from 'react';

// Progressive-enhancement reveal for .v3-reveal elements.
// Guarantees zero elements remain stuck at low opacity under SSR, no-JS, reduced motion,
// rapid mobile scrolling, or full-page screenshot captures.
export function useReveal(routeKey = '') {
  useEffect(() => {
    const els = [...document.querySelectorAll('.v3-reveal')];
    const reducedQuery = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const html = document.documentElement;

    if (reducedQuery || reducedMedia || !('IntersectionObserver' in window)) {
      html.classList.remove('js-anim');
      els.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    html.classList.add('js-anim');

    const revealVisibleOrPassed = () => {
      const vh = window.innerHeight || 900;
      for (const el of els) {
        if (el.classList.contains('is-visible')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 180) {
          el.classList.add('is-visible');
        }
      }
    };

    revealVisibleOrPassed();

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < (window.innerHeight || 900) + 180) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px 180px 0px' },
    );

    for (const el of els) {
      if (!el.classList.contains('is-visible')) {
        io.observe(el);
      }
    }

    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });

    // <= 500ms safety fallback guarantees full-page captures and tall mobile pages never show faded sections.
    const fallbackTimer = window.setTimeout(() => {
      for (const el of els) {
        el.classList.add('is-visible');
      }
      io.disconnect();
      window.removeEventListener('scroll', revealVisibleOrPassed);
    }, 360);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('scroll', revealVisibleOrPassed);
      io.disconnect();
    };
  }, [routeKey]);
}
