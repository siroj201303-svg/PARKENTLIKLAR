import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Captions,
  Film,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {MovieItem} from '../types';

interface MoviePlayerModalProps {
  movie: MovieItem;
  onClose: () => void;
}

const PREVIEW_DURATION_SEC = 180; // 3-daqiqalik interaktiv HD kino oqimi

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const MoviePlayerModal: React.FC<MoviePlayerModalProps> = ({movie, onClose}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [quality, setQuality] = useState<'1080p HD' | '720p'>('1080p HD');
  const [currentSec, setCurrentSec] = useState(0);

  const hasExternalVideo = Boolean(
    movie.videoUrl &&
      (/^https?:\/\//i.test(movie.videoUrl) ||
        movie.videoUrl.startsWith('/uploads/') ||
        movie.videoUrl.startsWith('blob:') ||
        movie.videoUrl.startsWith('data:video/'))
  );

  const storyCaptions = useMemo(
    () => [
      `${movie.title} (${movie.year}) · ${movie.language}`,
      movie.description,
      `1-bob: Qahramonlar kutilmagan voqea ostonasida yo‘lga chiqadi.`,
      `2-bob: Asosiy burilish nuqtasi — sirlarga oydinlik kiritilmoqda.`,
      `3-bob: Hal qiluvchi sahna va yakuniy natija yaqinlashmoqda.`,
    ],
    [movie.description, movie.language, movie.title, movie.year]
  );

  const activeCaption = useMemo(() => {
    const idx = Math.min(
      storyCaptions.length - 1,
      Math.floor((currentSec / PREVIEW_DURATION_SEC) * storyCaptions.length)
    );
    return storyCaptions[idx];
  }, [currentSec, storyCaptions]);

  // Ambient cinema soundtrack synced with Play/Pause/Mute when playing built-in stream
  useEffect(() => {
    if (hasExternalVideo) return;

    const stopScore = () => {
      if (audioTimerRef.current !== null) {
        window.clearInterval(audioTimerRef.current);
        audioTimerRef.current = null;
      }
    };

    if (!isPlaying || muted) {
      stopScore();
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const genreLower = movie.genre.toLowerCase();
    const chord = genreLower.includes('fantastika')
      ? [196.0, 246.94, 293.66, 392.0]
      : genreLower.includes('jangari')
      ? [146.83, 174.61, 220.0, 261.63]
      : genreLower.includes('komediya')
      ? [261.63, 329.63, 392.0, 523.25]
      : [220.0, 261.63, 329.63, 440.0];

    let step = 0;
    const playBar = () => {
      if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(chord[step % chord.length], now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.028, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.6);
      step += 1;
    };

    playBar();
    audioTimerRef.current = window.setInterval(playBar, 1500);

    return stopScore;
  }, [hasExternalVideo, isPlaying, movie.genre, muted]);

  useEffect(() => {
    return () => {
      if (audioTimerRef.current !== null) {
        window.clearInterval(audioTimerRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  // Playback timer
  useEffect(() => {
    if (hasExternalVideo || !isPlaying) return;
    const id = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + 0.25 >= PREVIEW_DURATION_SEC) {
          setIsPlaying(false);
          return PREVIEW_DURATION_SEC;
        }
        return prev + 0.25;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [hasExternalVideo, isPlaying]);

  // Real-time animated 16:9 Cinema Canvas Renderer
  useEffect(() => {
    if (hasExternalVideo) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const genreLower = movie.genre.toLowerCase();
    const isSciFi = genreLower.includes('fantastika');
    const isAction = genreLower.includes('jangari') || genreLower.includes('detektiv');
    const isHistory = genreLower.includes('tarix');

    const stars = Array.from({length: 65}, (_, i) => ({
      x: ((i * 137) % 1000) / 1000,
      y: ((i * 293) % 1000) / 1000,
      r: 0.7 + (i % 3) * 0.6,
      speed: 0.015 + (i % 5) * 0.006,
    }));

    const render = (nowMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const t = currentSec + (isPlaying ? (nowMs % 1000) / 1000 * 0.25 : 0);

      // Background atmospheric sky gradient
      const bg = ctx.createLinearGradient(0, 0, w, h);
      if (isSciFi) {
        bg.addColorStop(0, '#020617');
        bg.addColorStop(0.55, '#0f172a');
        bg.addColorStop(1, '#064e3b');
      } else if (isAction) {
        bg.addColorStop(0, '#09090b');
        bg.addColorStop(0.5, '#18181b');
        bg.addColorStop(1, '#0c4a6e');
      } else if (isHistory) {
        bg.addColorStop(0, '#1c1917');
        bg.addColorStop(0.55, '#431407');
        bg.addColorStop(1, '#0f172a');
      } else {
        bg.addColorStop(0, '#052e16');
        bg.addColorStop(0.5, '#0f172a');
        bg.addColorStop(1, '#1c1917');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Moving stars / city lights
      for (const s of stars) {
        const sx = ((s.x + t * s.speed) % 1) * w;
        const sy = s.y * h * 0.72;
        const alpha = 0.35 + 0.45 * Math.sin(t * 2 + s.x * 10);
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dynamic focal light / planet / spotlight
      if (isSciFi) {
        const px = w * 0.72;
        const py = h * 0.36 + Math.sin(t * 0.6) * 8;
        const glow = ctx.createRadialGradient(px, py, 10, px, py, 140);
        glow.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
        glow.addColorStop(0.5, 'rgba(16, 185, 129, 0.16)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 140, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const beamX = w * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.45)));
        const beam = ctx.createRadialGradient(beamX, h * 0.3, 15, beamX, h * 0.45, 220);
        beam.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
        beam.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beam;
        ctx.fillRect(0, 0, w, h);
      }

      // Parallax horizon mountains / city silhouette
      ctx.fillStyle = 'rgba(9, 9, 11, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) {
        const offset = Math.sin((x + t * 28) * 0.012) * 26 + Math.cos(x * 0.025) * 14;
        ctx.lineTo(x, h * 0.72 + offset);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Foreground silhouettes
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 32) {
        const offset = Math.cos((x + t * 48) * 0.018) * 18;
        ctx.lineTo(x, h * 0.84 + offset);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Letterbox cinema bars
      ctx.fillStyle = 'rgba(0,0,0,0.92)';
      ctx.fillRect(0, 0, w, 26);
      ctx.fillRect(0, h - 26, w, 26);

      // Opening title sequence (first 8 seconds)
      if (t < 8) {
        const fade = t < 1 ? t : t > 6.5 ? Math.max(0, (8 - t) / 1.5) : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(movie.title.toUpperCase(), w / 2, h * 0.44);
        ctx.fillStyle = '#34d399';
        ctx.font = '600 13px monospace';
        ctx.fillText(`KOD #${movie.code} · ${movie.year} · ${movie.genre}`, w / 2, h * 0.52);
        ctx.restore();
      }

      if (isPlaying) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentSec, hasExternalVideo, isPlaying, movie.code, movie.genre, movie.title, movie.year]);

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={containerRef}
        className="w-full max-w-2xl bg-stone-950 text-white rounded-2xl border border-stone-800 overflow-hidden flex flex-col"
      >
        {/* Top Player Header */}
        <div className="px-4 py-3 bg-stone-900 border-b border-stone-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Film className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-display text-sm font-bold truncate">
                {movie.title} (Kod: {movie.code})
              </h3>
              <p className="text-[11px] text-stone-400 truncate">
                {movie.genre} · {movie.year} · ★ {movie.rating.toFixed(1)} · {movie.language}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white cursor-pointer shrink-0"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Viewport */}
        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
          {hasExternalVideo ? (
            <video
              src={movie.videoUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain"
            />
          ) : (
            <>
              <canvas
                ref={canvasRef}
                width={854}
                height={480}
                onClick={() => setIsPlaying((p) => !p)}
                className="w-full h-full object-cover cursor-pointer"
              />

              {/* Quality badge */}
              <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 border border-stone-700 font-mono text-[10px] text-emerald-400">
                {quality}
              </div>

              {/* Center Pause Overlay */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={() => {
                    if (currentSec >= PREVIEW_DURATION_SEC) setCurrentSec(0);
                    setIsPlaying(true);
                  }}
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-emerald-600/95 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg cursor-pointer"
                  aria-label="Ijro etish"
                >
                  <Play className="w-6 h-6 ml-0.5" />
                </button>
              )}

              {/* Subtitles Overlay */}
              {subtitlesOn && (
                <div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center">
                  <p className="px-3 py-1.5 rounded-lg bg-black/75 text-stone-100 text-[11px] sm:text-xs text-center max-w-lg leading-snug">
                    {activeCaption}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Interactive Player Controls Bar (for built-in stream) */}
        {!hasExternalVideo && (
          <div className="px-4 py-3 bg-stone-900 border-t border-stone-800 space-y-2.5">
            <input
              type="range"
              min={0}
              max={PREVIEW_DURATION_SEC}
              step={1}
              value={Math.floor(currentSec)}
              onChange={(e) => setCurrentSec(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer h-1.5"
              aria-label="Vaqt chizig‘i"
            />

            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlaying && currentSec >= PREVIEW_DURATION_SEC) setCurrentSec(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'Pauza' : 'Ko‘rish'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer"
                  aria-label={muted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <span className="font-mono text-[11px] text-stone-400 tabular-nums">
                  {formatClock(currentSec)} / {formatClock(PREVIEW_DURATION_SEC)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSubtitlesOn((s) => !s)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                    subtitlesOn
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                      : 'bg-stone-800 text-stone-400'
                  }`}
                >
                  <Captions className="w-3.5 h-3.5" />
                  <span>Subtitr</span>
                </button>

                <button
                  type="button"
                  onClick={() => setQuality((q) => (q === '1080p HD' ? '720p' : '1080p HD'))}
                  className="px-2 py-1 rounded-md bg-stone-800 hover:bg-stone-700 text-[11px] font-mono text-stone-200 cursor-pointer"
                >
                  {quality}
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer"
                  aria-label="To‘liq ekran"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
