/**
 * Post-submission celebration (Tier 2 decoration) — star-shaped confetti
 * bursts, side cannons, and a fireworks finale via canvas-confetti.
 * Renders on a dedicated main-thread canvas (useWorker: false) so the
 * animation composites reliably everywhere; the canvas is removed on cancel.
 * Returns a cancel function so unmount/StrictMode cleanup stops the show.
 */
import confetti from 'canvas-confetti';

// JioHotstar gradient spectrum — blue → violet → purple → magenta + white.
const COLORS = ['#1F6FE5', '#8A5CFF', '#B12EAE', '#E5197A', '#FFFFFF'];

export function launchSpaceCelebration(): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  const canvas = document.createElement('canvas');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100;';
  document.body.appendChild(canvas);

  const fire = confetti.create(canvas, { resize: true, useWorker: false });
  const timers: number[] = [];

  // Opening starburst from behind the card
  fire({
    particleCount: 140,
    spread: 110,
    startVelocity: 42,
    origin: { y: 0.58 },
    colors: COLORS,
    shapes: ['star', 'circle'],
    scalar: 1.15,
    ticks: 240,
  });

  // Side cannons
  const cannon = (x: number, angle: number) =>
    fire({
      particleCount: 55,
      angle,
      spread: 55,
      origin: { x, y: 0.62 },
      colors: COLORS,
      startVelocity: 55,
      ticks: 220,
    });
  timers.push(
    window.setTimeout(() => {
      cannon(0, 60);
      cannon(1, 120);
    }, 300),
  );

  // Fireworks finale — random bursts across the upper sky
  const end = Date.now() + 2400;
  const interval = window.setInterval(() => {
    if (Date.now() > end) {
      window.clearInterval(interval);
      return;
    }
    fire({
      particleCount: 45,
      spread: 360,
      startVelocity: 32,
      gravity: 0.8,
      decay: 0.93,
      scalar: 0.9 + Math.random() * 0.5,
      origin: { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.35 },
      colors: COLORS,
      shapes: ['star', 'circle'],
      ticks: 200,
    });
  }, 320);

  // Remove the canvas once the show is over (last burst + longest ticks)
  const cleanup = window.setTimeout(() => canvas.remove(), 8000);

  return () => {
    timers.forEach(t => window.clearTimeout(t));
    window.clearInterval(interval);
    window.clearTimeout(cleanup);
    fire.reset();
    canvas.remove();
  };
}
