/**
 * JioHotstar cosmic backdrop (Tier 2 presentation only).
 * Recreates the app's sign-in aesthetic: a broad purple→crimson aurora glow
 * across the top of a near-black sky with a faint starfield up top.
 *
 * PERFORMANCE: the scene is static, so it is painted to the canvas ONCE on
 * mount and only repainted on (debounced) resize — there is no
 * requestAnimationFrame loop. This keeps the main thread and GPU idle while
 * the survey is used/scrolled, which matters on low-end devices.
 */
import { useEffect, useRef } from 'react';

type Star = { x: number; y: number; r: number; a: number };

// Deterministic pseudo-random so the starfield is stable across repaints
// without pulling in a PRNG dependency.
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function makeStars(count: number): Star[] {
  const rand = seeded(20260713);
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand() * rand(), // bias toward the top where the glow lives
    r: 0.4 + rand() * 1.2,
    a: 0.25 + rand() * 0.6,
  }));
}

const STARS = makeStars(140);

export default function SpaceScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const paint = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Aurora — overlapping purple + crimson blooms hugging the top edge.
      ctx.globalCompositeOperation = 'lighter';
      const purple = ctx.createRadialGradient(w * 0.32, -h * 0.12, 0, w * 0.32, -h * 0.12, Math.max(w, h) * 0.9);
      purple.addColorStop(0, 'rgba(120, 40, 190, 0.42)');
      purple.addColorStop(0.45, 'rgba(88, 30, 150, 0.15)');
      purple.addColorStop(1, 'rgba(10, 6, 16, 0)');
      ctx.fillStyle = purple;
      ctx.fillRect(0, 0, w, h);

      const crimson = ctx.createRadialGradient(w * 0.66, -h * 0.06, 0, w * 0.66, -h * 0.06, Math.max(w, h) * 0.8);
      crimson.addColorStop(0, 'rgba(200, 36, 96, 0.32)');
      crimson.addColorStop(0.5, 'rgba(150, 28, 70, 0.12)');
      crimson.addColorStop(1, 'rgba(10, 6, 16, 0)');
      ctx.fillStyle = crimson;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';

      // Starfield — fades out toward the darker lower half.
      for (const s of STARS) {
        const y = s.y * h;
        const depth = Math.max(0, 1 - y / (h * 0.62));
        if (depth <= 0) continue;
        ctx.fillStyle = `rgba(236, 226, 255, ${s.a * depth})`;
        ctx.beginPath();
        ctx.arc(s.x * w, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Vignette so the lower corners fall fully to black.
      const vg = ctx.createRadialGradient(w * 0.5, h * 0.3, Math.min(w, h) * 0.4, w * 0.5, h * 0.55, Math.max(w, h) * 0.85);
      vg.addColorStop(0, 'rgba(10, 6, 16, 0)');
      vg.addColorStop(1, 'rgba(4, 2, 8, 0.7)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    };

    paint();

    // Repaint only when the viewport actually changes size (debounced) — not
    // on every scroll-driven mobile URL-bar resize spam.
    let timer: number | undefined;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const onResize = () => {
      if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return;
      lastW = window.innerWidth;
      lastH = window.innerHeight;
      window.clearTimeout(timer);
      timer = window.setTimeout(paint, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="space-scene" aria-hidden="true">
      <canvas ref={canvasRef} className="space-scene-canvas" />
    </div>
  );
}
