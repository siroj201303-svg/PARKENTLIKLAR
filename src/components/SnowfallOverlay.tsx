import React, {useEffect, useRef} from 'react';

interface SnowfallOverlayProps {
  theme?: 'dark' | 'mixed';
}

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  wobblePhase: number;
  wobbleSpeed: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  isCrystal: boolean;
}

export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({theme = 'mixed'}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(95, Math.max(48, Math.floor((width * height) / 14500)));
    const createFlake = (randomY = false): Flake => {
      const isCrystal = Math.random() < 0.34;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -16 - Math.random() * 60,
        radius: isCrystal ? 4.2 + Math.random() * 4.5 : 1.6 + Math.random() * 3.1,
        speedY: 0.55 + Math.random() * 1.25,
        speedX: (Math.random() - 0.5) * 0.35,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.012 + Math.random() * 0.02,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.018,
        opacity: 0.45 + Math.random() * 0.48,
        isCrystal,
      };
    };

    const flakes: Flake[] = Array.from({length: count}, () => createFlake(true));

    const drawCrystal = (f: Flake) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotation);
      ctx.globalAlpha = f.opacity;

      const r = f.radius;
      ctx.lineWidth = Math.max(1, r * 0.16);
      ctx.lineCap = 'round';
      ctx.strokeStyle =
        theme === 'dark' ? 'rgba(224, 242, 254, 0.95)' : 'rgba(56, 189, 248, 0.72)';

      if (theme === 'mixed') {
        ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
        ctx.shadowBlur = 4;
      }

      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(-r * 0.25, -r * 0.78);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(r * 0.25, -r * 0.78);
        ctx.stroke();
      }

      // Bright white center dot
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    };

    const drawSoftFlake = (f: Flake) => {
      ctx.save();
      ctx.globalAlpha = f.opacity;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);

      if (theme === 'dark') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.shadowColor = 'rgba(186, 230, 253, 0.85)';
        ctx.shadowBlur = 6;
      } else {
        ctx.fillStyle = 'rgba(240, 249, 255, 0.95)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 0.8;
        ctx.shadowColor = 'rgba(14, 165, 233, 0.28)';
        ctx.shadowBlur = 4;
      }

      ctx.fill();
      if (theme === 'mixed') {
        ctx.stroke();
      }
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.wobblePhase += f.wobbleSpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.wobblePhase) * 0.45;
        f.rotation += f.rotationSpeed;

        if (f.y > height + 18) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 18) f.x = -14;
        if (f.x < -18) f.x = width + 14;

        if (f.isCrystal) {
          drawCrystal(f);
        } else {
          drawSoftFlake(f);
        }
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none"
    />
  );
};
