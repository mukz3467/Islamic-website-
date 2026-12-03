import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface AmbientMediaFrameProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  enableDrift?: boolean;
  showAmbientMotes?: boolean;
  priority?: boolean;
}

export default function AmbientMediaFrame({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  enableDrift = true,
  showAmbientMotes = false,
  priority = false,
}: AmbientMediaFrameProps) {
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(enableDrift);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Optional calm ambient golden bokeh / lantern dust shimmer canvas (100% self-contained, zero external video dependency)
  useEffect(() => {
    if (!showAmbientMotes || !isPlaying) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const particles = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 53) % 100) / 100,
      y: ((i * 37) % 100) / 100,
      r: 1.1 + (i % 4) * 0.7,
      speed: 0.00018 + (i % 5) * 0.00008,
      phase: i * 1.1,
    }));

    const draw = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
        canvas.width = Math.max(1, Math.floor(rect.width));
        canvas.height = Math.max(1, Math.floor(rect.height));
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        const py = ((p.y - time * p.speed) % 1 + 1) % 1;
        const px = p.x + Math.sin(time * 0.0007 + p.phase) * 0.015;
        const alpha = 0.16 + 0.22 * Math.sin(time * 0.0014 + p.phase);

        const gx = px * canvas.width;
        const gy = py * canvas.height;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, p.r * 4.5);
        grad.addColorStop(0, `rgba(235, 206, 122, ${alpha})`);
        grad.addColorStop(1, 'rgba(235, 206, 122, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, p.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [showAmbientMotes, isPlaying]);

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border border-[#d4af37]/20 bg-[#082018] ${aspectClass}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
            isPlaying ? 'animate-serene-drift' : 'group-hover:scale-[1.03]'
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0b2e22] via-[#061b14] to-[#041510] p-8 text-center">
          <svg
            width="52"
            height="52"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="mb-4 text-[#d4af37]/70"
          >
            <path
              d="M32 6L39.6 24.4L58 32L39.6 39.6L32 58L24.4 39.6L6 32L24.4 24.4L32 6Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle cx="32" cy="32" r="8" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <p className="font-display text-xl text-[#f4f1e8]">{alt}</p>
        </div>
      )}

      {showAmbientMotes && isPlaying && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}

      {/* Subtle architectural vignette scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041510]/80 via-[#041510]/10 to-transparent"
      />

      {(caption || enableDrift) && (
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-5 py-3.5">
          {caption ? (
            <p className="text-xs text-[#e5e2d7]/90 truncate">{caption}</p>
          ) : (
            <span />
          )}
          {enableDrift && (
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Pause ambient motion' : 'Play ambient motion'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/30 bg-[#041510]/75 text-[#e6cb7a] transition-colors hover:border-[#d4af37]/60 hover:bg-[#082018]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
