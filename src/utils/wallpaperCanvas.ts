import type {WallpaperItem} from '../types';

export function renderWallpaperToCanvas(
  canvas: HTMLCanvasElement,
  wp: WallpaperItem,
  width = 1080,
  height = 1920
): void {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const [c1, c2, c3] = wp.palette;

  // Base linear gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.55, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Pattern layer
  ctx.save();
  if (wp.pattern === 'orbs') {
    const r1 = ctx.createRadialGradient(
      width * 0.25,
      height * 0.28,
      10,
      width * 0.25,
      height * 0.28,
      width * 0.55
    );
    r1.addColorStop(0, 'rgba(255,255,255,0.22)');
    r1.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = r1;
    ctx.fillRect(0, 0, width, height);

    const r2 = ctx.createRadialGradient(
      width * 0.8,
      height * 0.72,
      10,
      width * 0.8,
      height * 0.72,
      width * 0.6
    );
    r2.addColorStop(0, 'rgba(255,255,255,0.16)');
    r2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = r2;
    ctx.fillRect(0, 0, width, height);
  } else if (wp.pattern === 'waves') {
    for (let layer = 0; layer < 5; layer++) {
      ctx.beginPath();
      const baseY = height * (0.35 + layer * 0.13);
      ctx.moveTo(0, height);
      ctx.lineTo(0, baseY);
      for (let x = 0; x <= width; x += 24) {
        const y =
          baseY +
          Math.sin((x / width) * Math.PI * 2.5 + layer * 1.1) * (height * 0.045);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = `rgba(255,255,255,${0.05 + layer * 0.025})`;
      ctx.fill();
    }
  } else if (wp.pattern === 'peaks') {
    for (let layer = 0; layer < 4; layer++) {
      ctx.beginPath();
      const baseY = height * (0.45 + layer * 0.12);
      ctx.moveTo(0, height);
      ctx.lineTo(0, baseY + 60);
      ctx.lineTo(width * 0.28, baseY - 120 + layer * 25);
      ctx.lineTo(width * 0.54, baseY + 40);
      ctx.lineTo(width * 0.82, baseY - 150 + layer * 30);
      ctx.lineTo(width, baseY + 20);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = `rgba(0,0,0,${0.12 + layer * 0.08})`;
      ctx.fill();
    }
  } else if (wp.pattern === 'rings') {
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    for (let r = 120; r < width * 0.95; r += 90) {
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.44, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    const step = Math.round(width / 12);
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function downloadWallpaperPng(wp: WallpaperItem): void {
  const canvas = document.createElement('canvas');
  renderWallpaperToCanvas(canvas, wp, 1080, 1920);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `${wp.code}-${wp.title.toLowerCase().replace(/\s+/g, '-')}.png`;
  a.click();
}
