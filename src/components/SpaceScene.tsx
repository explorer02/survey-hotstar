/**
 * JioHotstar cosmic backdrop (Tier 2 presentation only).
 * Recreates the app's sign-in aesthetic: a broad purple→crimson aurora glow
 * across the top of a near-black sky, with a faint, gently twinkling starfield
 * concentrated up top. All motion is time-based (pure functions of elapsed
 * time) so the scene stays coherent even when requestAnimationFrame is
 * throttled. Honors prefers-reduced-motion by rendering a single static frame.
 */
import { useEffect, useRef } from 'react';

type Star = { x: number; y: number; r: number; phase: number; tw: number };

function makeStars(count: number, rand: () => number): Star[] {
  return Array.from({ length: count }, () => ({
    x: rand(),
    // bias stars toward the top where the glow lives
    y: rand() * rand(),
    r: 0.4 + rand() * 1.2,
    phase: rand() * Math.PI * 2,
    tw: 0.4 + rand() * 0.6,
  }));
}

export default function SpaceScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // willReadFrequently keeps the canvas on the CPU rasterizer — trivial for
    // this scene and it composites reliably in embedded/preview captures.
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rand = Math.random;
    const stars = makeStars(150, rand);
    const t0 = performance.now();

    // The signature aurora: overlapping purple + crimson blooms hugging the top
    // edge, breathing slowly. Uses "lighter" so the two hues mix into magenta.
    const drawAurora = (t: number) => {
      const breathe = 0.9 + 0.1 * Math.sin(t / 6000);
      ctx.globalCompositeOperation = 'lighter';

      const purple = ctx.createRadialGradient(
        w * 0.32,
        -h * 0.12,
        0,
        w * 0.32,
        -h * 0.12,
        Math.max(w, h) * 0.9 * breathe,
      );
      purple.addColorStop(0, 'rgba(120, 40, 190, 0.45)');
      purple.addColorStop(0.45, 'rgba(88, 30, 150, 0.16)');
      purple.addColorStop(1, 'rgba(10, 6, 16, 0)');
      ctx.fillStyle = purple;
      ctx.fillRect(0, 0, w, h);

      const crimson = ctx.createRadialGradient(
        w * 0.66,
        -h * 0.06,
        0,
        w * 0.66,
        -h * 0.06,
        Math.max(w, h) * 0.8 * breathe,
      );
      crimson.addColorStop(0, 'rgba(200, 36, 96, 0.34)');
      crimson.addColorStop(0.5, 'rgba(150, 28, 70, 0.12)');
      crimson.addColorStop(1, 'rgba(10, 6, 16, 0)');
      ctx.fillStyle = crimson;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'source-over';
    };

    const drawStars = (t: number) => {
      for (const s of stars) {
        const x = s.x * w;
        const y = s.y * h;
        // fade stars out as they approach the darker lower half
        const depth = Math.max(0, 1 - y / (h * 0.62));
        if (depth <= 0) continue;
        const twinkle = reduced ? 0.7 : 0.45 + 0.55 * Math.sin(t / 1500 + s.phase) ** 2;
        ctx.fillStyle = `rgba(236, 226, 255, ${0.5 * depth * twinkle * s.tw})`;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // Gentle vignette so the lower corners fall fully to black.
    const drawVignette = () => {
      const g = ctx.createRadialGradient(
        w * 0.5,
        h * 0.3,
        Math.min(w, h) * 0.4,
        w * 0.5,
        h * 0.55,
        Math.max(w, h) * 0.85,
      );
      g.addColorStop(0, 'rgba(10, 6, 16, 0)');
      g.addColorStop(1, 'rgba(4, 2, 8, 0.7)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };

    const frame = () => {
      const now = performance.now();
      const t = now - t0;
      ctx.clearRect(0, 0, w, h);
      drawAurora(t);
      drawStars(t);
      drawVignette();
      if (!reduced) raf = requestAnimationFrame(frame);
    };

    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="space-scene" aria-hidden="true">
      <canvas ref={canvasRef} className="space-scene-canvas" />
    </div>
  );
}
