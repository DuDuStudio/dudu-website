import { useEffect } from 'react';

// Scroll-driven chapter reveal (data-chapter-visible) and panoramic media band depth (data-band-depth).
// Guarantees zero elements remain stuck at opacity: 0 under SSR, no-JS, reduced motion,
// rapid mobile scrolling, or full-page screenshot captures. Zero inline styles.
export function useReveal(routeKey = '', onActiveChapter = null) {
  useEffect(() => {
    const chapters = [...document.querySelectorAll('[data-chapter]')];
    const bands = [...document.querySelectorAll('[data-media-band]')];
    const reducedQuery = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const html = document.documentElement;

    const markAllVisible = () => {
      for (const el of chapters) {
        el.setAttribute('data-chapter-visible', 'true');
      }
      for (const band of bands) {
        band.setAttribute('data-band-depth', 'mid');
      }
    };

    const syncActiveChapter = () => {
      if (typeof onActiveChapter !== 'function' || chapters.length === 0) return;
      const anchorY = Math.max(120, (window.innerHeight || 900) * 0.32);
      let currentId = chapters[0].id || '';
      for (const el of chapters) {
        if (!el.id) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          currentId = el.id;
        }
      }
      if (currentId) onActiveChapter(currentId);
    };

    if (reducedQuery || reducedMedia || !('IntersectionObserver' in window)) {
      html.classList.remove('js-chapter-motion');
      markAllVisible();
      syncActiveChapter();
      window.addEventListener('scroll', syncActiveChapter, { passive: true });
      return () => {
        window.removeEventListener('scroll', syncActiveChapter);
      };
    }

    // Mark above-the-fold chapters visible BEFORE enabling transition class
    // so initial viewport content never renders mid-fade (zero half-opacity flash).
    const vhInit = window.innerHeight || 900;
    for (const el of chapters) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vhInit + 120) {
        el.setAttribute('data-chapter-visible', 'true');
      }
    }

    html.classList.add('js-chapter-motion');

    const updateBandDepth = () => {
      const vh = window.innerHeight || 900;
      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        if (center > vh * 0.72) {
          band.setAttribute('data-band-depth', 'enter');
        } else if (center < vh * 0.28) {
          band.setAttribute('data-band-depth', 'exit');
        } else {
          band.setAttribute('data-band-depth', 'mid');
        }
      }
    };

    const revealVisibleOrPassed = () => {
      const vh = window.innerHeight || 900;
      for (const el of chapters) {
        if (el.getAttribute('data-chapter-visible') === 'true') continue;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 160) {
          el.setAttribute('data-chapter-visible', 'true');
        }
      }
      updateBandDepth();
      syncActiveChapter();
    };

    revealVisibleOrPassed();

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < (window.innerHeight || 900) + 160) {
            entry.target.setAttribute('data-chapter-visible', 'true');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px 160px 0px' },
    );

    for (const el of chapters) {
      if (el.getAttribute('data-chapter-visible') !== 'true') {
        io.observe(el);
      }
    }

    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });

    // Safety fallback guarantees full-page captures and tall mobile pages never stay hidden.
    const fallbackTimer = window.setTimeout(() => {
      for (const el of chapters) {
        el.setAttribute('data-chapter-visible', 'true');
      }
      io.disconnect();
    }, 360);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('scroll', revealVisibleOrPassed);
      io.disconnect();
    };
  }, [routeKey, onActiveChapter]);
}
