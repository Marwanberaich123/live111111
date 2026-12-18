import { useEffect, useRef } from 'react';

interface ConfettiCanvasProps {
  burstKey: number;
  intensity?: 'medium' | 'victory';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  life: number;
  maxLife: number;
}

const COLORS = ['#F59E0B', '#FBBF24', '#F8FAFC', '#10B981', '#EF4444', '#38BDF8', '#EC4899'];

export function ConfettiCanvas({ burstKey, intensity = 'victory' }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const count = intensity === 'victory' ? 120 : 55;
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const originX = intensity === 'victory' ? Math.random() * canvas.width : canvas.width * (0.3 + Math.random() * 0.4);
      const originY = intensity === 'victory' ? -10 - Math.random() * 80 : canvas.height * 0.4;
      particles.push({
        x: originX,
        y: originY,
        vx: (Math.random() - 0.5) * (intensity === 'victory' ? 6 : 11),
        vy: intensity === 'victory' ? 2.5 + Math.random() * 5 : -6 - Math.random() * 6,
        size: 5 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        life: 0,
        maxLife: 110 + Math.random() * 90,
      });
    }

    let frameId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of particles) {
        p.life += 1;
        if (p.life > p.maxLife) continue;
        alive += 1;
        p.vy += 0.14;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        ctx.restore();
      }
      if (alive > 0) {
        frameId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [burstKey, intensity]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    />
  );
}
