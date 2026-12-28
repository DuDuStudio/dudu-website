import { useEffect, useRef } from 'react';

export default function PosterCrosshairs() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const staticPreview = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    let pointer = null;
    let frame = 0;
    let width = 0;
    let height = 0;
    let density = 1;

    const draw = () => {
      frame = 0;
      context.clearRect(0, 0, canvas.width / density, canvas.height / density);
      context.strokeStyle = 'rgba(9, 9, 11, 0.16)';
      context.beginPath();
      const marks = [[0.5, 0.24], [0.25, 0.62], [0.75, 0.62], [0.5, 0.92]];
      for (const [column, row] of marks) {
        const x = Math.round(width * column + (pointer?.x || 0)) + 0.5;
        const y = Math.round(height * row + (pointer?.y || 0)) + 0.5;
        context.moveTo(x - 7, y);
        context.lineTo(x + 7, y);
        context.moveTo(x, y - 7);
        context.lineTo(x, y + 7);
      }
      context.stroke();
    };

    const update = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const syncSize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      density = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * density);
      const pixelHeight = Math.round(height * density);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      context.setTransform(density, 0, 0, density, 0, 0);
      update();
    };
    let resolution;
    const watchResolution = () => {
      resolution?.removeEventListener('change', watchResolution);
      resolution = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      resolution.addEventListener('change', watchResolution);
      syncSize();
    };
    const move = (event) => {
      if (staticPreview || motion.matches || event.pointerType !== 'mouse') return;
      pointer = {
        x: (event.clientX / window.innerWidth - 0.5) * 36,
        y: (event.clientY / window.innerHeight - 0.5) * 24,
      };
      update();
    };
    const reset = () => {
      pointer = null;
      update();
    };
    const poster = canvas.parentElement;
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(syncSize);
    resize?.observe(canvas);
    watchResolution();
    window.addEventListener('resize', syncSize);
    poster.addEventListener('pointermove', move);
    poster.addEventListener('pointerleave', reset);
    motion.addEventListener('change', reset);

    return () => {
      cancelAnimationFrame(frame);
      resize?.disconnect();
      resolution.removeEventListener('change', watchResolution);
      window.removeEventListener('resize', syncSize);
      poster.removeEventListener('pointermove', move);
      poster.removeEventListener('pointerleave', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);

  return <canvas className="poster__crosshairs" ref={canvasRef} aria-hidden="true" />;
}
