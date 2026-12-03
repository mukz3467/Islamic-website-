import { useState, type MouseEvent } from 'react';
import { DAILY_DUAS } from '../data/content';

export default function DuaShowcaseVisual() {
  const [selectedId, setSelectedId] = useState(DAILY_DUAS[0].id);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const currentDua = DAILY_DUAS.find((d) => d.id === selectedId) ?? DAILY_DUAS[0];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 6, ry: x * 7 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex h-full min-h-[410px] flex-col justify-between overflow-hidden rounded-xl border border-[#d4af37]/20 bg-gradient-to-b from-[#0b2a1f] via-[#071d15] to-[#041510] p-6 sm:p-8"
      style={{ perspective: '1000px' }}
    >
      {/* Precision Islamic Pointed Arch & Girih Geometric Filigree SVG */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 480"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <defs>
          <radialGradient id="lanternWarmth" cx="50%" cy="22%" r="60%">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#041510" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="600" height="480" fill="url(#lanternWarmth)" />
        {/* Pointed Mihrab Arch */}
        <path
          d="M52 460V215C52 128 164 62 300 28C436 62 548 128 548 215V460"
          stroke="#d4af37"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
        <path
          d="M72 460V220C72 142 174 82 300 50C426 82 528 142 528 220V460"
          stroke="#d4af37"
          strokeOpacity="0.2"
          strokeWidth="1"
        />
        {/* Hanging Brass Lantern Silhouette */}
        <line x1="300" y1="0" x2="300" y2="56" stroke="#d4af37" strokeOpacity="0.55" strokeWidth="1.2" />
        <path
          d="M286 56L300 44L314 56L310 88L300 96L290 88L286 56Z"
          stroke="#d4af37"
          strokeOpacity="0.65"
          strokeWidth="1.2"
          fill="#d4af37"
          fillOpacity="0.1"
        />
        {/* Corner 8-pointed rosettes */}
        <g stroke="#d4af37" strokeOpacity="0.25" strokeWidth="1">
          <rect x="28" y="28" width="24" height="24" />
          <rect x="28" y="28" width="24" height="24" transform="rotate(45 40 40)" />
          <rect x="548" y="28" width="24" height="24" />
          <rect x="548" y="28" width="24" height="24" transform="rotate(45 560 40)" />
        </g>
      </svg>

      {/* Interactive Category Switcher */}
      <div
        role="tablist"
        aria-label="Daily Dua categories"
        className="relative z-10 flex flex-wrap items-center justify-center gap-1.5"
      >
        {DAILY_DUAS.map((dua) => {
          const active = dua.id === currentDua.id;
          return (
            <button
              key={dua.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(dua.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                active
                  ? 'bg-[#d4af37] text-[#041510]'
                  : 'border border-[#d4af37]/20 bg-[#041510]/60 text-[#b7c6bd] hover:border-[#d4af37]/45 hover:text-[#f4f1e8]'
              }`}
            >
              {dua.category}
            </button>
          );
        })}
      </div>

      {/* 3D Perspective Tilting Illuminated Manuscript Folio */}
      <div
        className="relative z-10 my-6 rounded-lg border border-[#d4af37]/30 bg-[#061c14]/90 px-6 py-7 text-center shadow-[0_24px_48px_-20px_rgba(0,0,0,0.7)] transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <p className="text-xs font-medium text-[#e6cb7a]">{currentDua.title}</p>
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic mt-4 text-2xl leading-[2.05] text-[#f4f1e8] sm:text-[1.75rem]"
        >
          {currentDua.arabic}
        </p>
        <p className="mt-4 text-xs italic leading-relaxed text-[#d4af37]/85">
          {currentDua.transliteration}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#d5dfd8]">
          “{currentDua.translation}”
        </p>
      </div>

      {/* Quiet Classical Attribution Footer */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-t border-[#d4af37]/15 pt-4 text-xs text-[#b7c6bd]">
        <span>Verified Prophetic Supplication</span>
        <span className="text-[#e6cb7a]">{currentDua.source}</span>
      </div>
    </div>
  );
}
