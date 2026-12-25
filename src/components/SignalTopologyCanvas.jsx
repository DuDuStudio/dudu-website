import { useEffect, useRef } from 'react';

// Deterministic research signal topology nodes positioned primarily on the right / upper field
// so the left hero text pocket remains pristine for WCAG 2.1 contrast.
const SEED_NODES = [
  { x: 0.56, y: 0.22, vx: 0.00018, vy: 0.00011, r: 2.2 },
  { x: 0.68, y: 0.16, vx: -0.00014, vy: 0.00015, r: 2.6 },
  { x: 0.82, y: 0.24, vx: -0.00016, vy: -0.00012, r: 2.4 },
  { x: 0.92, y: 0.34, vx: -0.00011, vy: 0.00014, r: 2.0 },
  { x: 0.62, y: 0.42, vx: 0.00015, vy: -0.00013, r: 2.8 },
  { x: 0.75, y: 0.38, vx: -0.00012, vy: 0.00016, r: 3.0 },
  { x: 0.88, y: 0.52, vx: -0.00015, vy: -0.00011, r: 2.4 },
  { x: 0.58, y: 0.64, vx: 0.00013, vy: -0.00014, r: 2.2 },
  { x: 0.72, y: 0.62, vx: 0.00011, vy: 0.00012, r: 2.8 },
  { x: 0.84, y: 0.72, vx: -0.00014, vy: -0.00015, r: 2.5 },
  { x: 0.94, y: 0.68, vx: -0.00012, vy: 0.00011, r: 2.0 },
  { x: 0.65, y: 0.78, vx: 0.00016, vy: -0.00010, r: 2.1 },
];

const EDGES = [
  [0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 5], [3, 6],
  [4, 5], [5, 6], [4, 7], [5, 8], [6, 9], [6, 10], [7, 8],
  [8, 9], [9, 10], [7, 11], [8, 11], [9, 11],
];

export default function SignalTopologyCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const host = canvas.closest('.hero-stage') || canvas.parentElement;
    if (!host) return undefined;

    const queryReduced = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = queryReduced || motionMedia.matches;

    const nodes = SEED_NODES.map((n) => ({ ...n, bx: n.x, by: n.y }));
    const pointer = { x: 0.76, y: 0.44, active: false };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let inViewport = true;
    let tick = 0;
    let pointerAttached = false;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (animate) => {
      ctx.clearRect(0, 0, width, height);

      if (animate) {
        tick += 1;
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (Math.abs(n.x - n.bx) > 0.045) n.vx *= -1;
          if (Math.abs(n.y - n.by) > 0.045) n.vy *= -1;
        }
      }

      const px = pointer.x * width;
      const py = pointer.y * height;

      // Compute display coordinates with gentle pointer offset.
      const coords = nodes.map((n) => {
        const cx = n.x * width;
        const cy = n.y * height;
        let ox = 0;
        let oy = 0;
        if (pointer.active && !isReduced) {
          const dx = px - cx;
          const dy = py - cy;
          const dist = Math.hypot(dx, dy);
          if (dist < 220 && dist > 1) {
            const pull = (1 - dist / 220) * 14;
            ox = (dx / dist) * pull;
            oy = (dy / dist) * pull;
          }
        }
        return { x: cx + ox, y: cy + oy, r: n.r };
      });

      // Draw optical blue signal connections.
      ctx.lineWidth = 1;
      for (let i = 0; i < EDGES.length; i += 1) {
        const [aIdx, bIdx] = EDGES[i];
        const a = coords[aIdx];
        const b = coords[bIdx];
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.16)';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Subtle traveling signal pulse dot along selected edges when animated.
        if (animate && i % 4 === 0) {
          const phase = (tick * 0.008 + i * 0.27) % 1;
          const sx = a.x + (b.x - a.x) * phase;
          const sy = a.y + (b.y - a.y) * phase;
          ctx.fillStyle = 'rgba(96, 165, 250, 0.42)';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw nodes and crisp 1px optical crosshairs on anchor nodes.
      for (let i = 0; i < coords.length; i += 1) {
        const c = coords[i];
        ctx.fillStyle = i % 3 === 0 ? 'rgba(96, 165, 250, 0.46)' : 'rgba(96, 165, 250, 0.28)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();

        if (i % 4 === 1) {
          ctx.strokeStyle = 'rgba(96, 165, 250, 0.24)';
          ctx.beginPath();
          ctx.moveTo(c.x - 7, c.y);
          ctx.lineTo(c.x + 7, c.y);
          ctx.moveTo(c.x, c.y - 7);
          ctx.lineTo(c.x, c.y + 7);
          ctx.stroke();
        }
      }
    };

    const loop = () => {
      rafId = 0;
      if (!inViewport || isReduced) return;
      drawFrame(true);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!isReduced && inViewport && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = (event.clientX - rect.left) / rect.width;
      pointer.y = (event.clientY - rect.top) / rect.height;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const attachPointer = () => {
      if (pointerAttached) return;
      host.addEventListener('pointermove', onPointerMove, { passive: true });
      host.addEventListener('pointerleave', onPointerLeave, { passive: true });
      pointerAttached = true;
    };

    const detachPointer = () => {
      if (!pointerAttached) return;
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerleave', onPointerLeave);
      pointer.active = false;
      pointerAttached = false;
    };

    const syncMotionPreference = () => {
      isReduced = queryReduced || motionMedia.matches;
      if (isReduced) {
        stopLoop();
        detachPointer();
        drawFrame(false);
      } else {
        attachPointer();
        startLoop();
      }
    };

    resize();
    drawFrame(false);
    syncMotionPreference();

    const onResize = () => {
      resize();
      if (isReduced || !inViewport) drawFrame(false);
    };

    let io;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          inViewport = entry.isIntersecting;
          if (inViewport) startLoop();
          else stopLoop();
        },
        { threshold: 0.02 },
      );
      io.observe(host);
    }

    window.addEventListener('resize', onResize, { passive: true });
    motionMedia.addEventListener('change', syncMotionPreference);

    return () => {
      stopLoop();
      detachPointer();
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      motionMedia.removeEventListener('change', syncMotionPreference);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-topology-canvas" aria-hidden="true" />;
}
