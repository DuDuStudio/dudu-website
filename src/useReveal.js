import { useEffect } from 'react';

// Marks .rv elements visible when scrolling into view; keeps them visible under reduced motion.
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.rv');
    const reducedQuery = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedQuery || reducedMedia || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
