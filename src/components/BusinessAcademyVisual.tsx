import { useState } from 'react';
import { BUSINESS_TRACKS } from '../data/content';

export default function BusinessAcademyVisual() {
  const [activeId, setActiveId] = useState(BUSINESS_TRACKS[0].id);
  const track = BUSINESS_TRACKS.find((t) => t.id === activeId) ?? BUSINESS_TRACKS[0];

  return (
    <div className="relative flex h-full min-h-[420px] flex-col justify-between overflow-hidden rounded-xl border border-[#d4af37]/20 bg-gradient-to-br from-[#0a271d] via-[#061b14] to-[#041510] p-6 sm:p-8">
      {/* Architectural 3D Isometric Muamalat Pavilion Diagram */}
      <div className="relative mb-6 flex items-center justify-center rounded-lg border border-[#d4af37]/15 bg-[#041510]/65 px-4 py-6">
        <svg
          viewBox="0 0 460 190"
          fill="none"
          aria-hidden="true"
          className="h-36 w-full max-w-[420px]"
        >
          <defs>
            <linearGradient id="goldFacet" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e6cb7a" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#9c7a24" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="emeraldFacet" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#15543e" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#072219" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          {/* Subtle Isometric Grid Platform */}
          <path
            d="M230 174L60 108L230 42L400 108L230 174Z"
            fill="#082018"
            stroke="#d4af37"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <path
            d="M230 158L98 108L230 58L362 108L230 158Z"
            fill="none"
            stroke="#d4af37"
            strokeOpacity="0.18"
            strokeWidth="1"
          />

          {/* Left Pillar — Honest Valuation */}
          <g
            className="transition-opacity duration-200"
            opacity={track.id === 'trade-ethics' ? 1 : 0.45}
          >
            <polygon points="145,108 175,96 175,58 145,70" fill="url(#emeraldFacet)" stroke="#d4af37" strokeWidth="1" />
            <polygon points="145,108 115,96 115,58 145,70" fill="#061b14" stroke="#d4af37" strokeOpacity="0.6" strokeWidth="1" />
            <polygon points="145,70 175,58 145,46 115,58" fill="url(#goldFacet)" stroke="#e6cb7a" strokeWidth="1" />
          </g>

          {/* Center Sovereign Arch Pavilion — Mudarabah & Balance */}
          <g
            className="transition-opacity duration-200"
            opacity={track.id === 'partnerships' ? 1 : 0.6}
          >
            <polygon points="230,124 274,106 274,48 230,66" fill="url(#emeraldFacet)" stroke="#d4af37" strokeWidth="1.2" />
            <polygon points="230,124 186,106 186,48 230,66" fill="#072219" stroke="#d4af37" strokeOpacity="0.7" strokeWidth="1.2" />
            <polygon points="230,66 274,48 230,30 186,48" fill="url(#goldFacet)" stroke="#e6cb7a" strokeWidth="1.2" />
            {/* Crown Balance Finial */}
            <circle cx="230" cy="20" r="5" stroke="#e6cb7a" strokeWidth="1.4" fill="#041510" />
            <line x1="230" y1="25" x2="230" y2="30" stroke="#e6cb7a" strokeWidth="1.2" />
          </g>

          {/* Right Pillar — Zakat Stewardship */}
          <g
            className="transition-opacity duration-200"
            opacity={track.id === 'stewardship' ? 1 : 0.45}
          >
            <polygon points="315,108 345,96 345,58 315,70" fill="url(#emeraldFacet)" stroke="#d4af37" strokeWidth="1" />
            <polygon points="315,108 285,96 285,58 315,70" fill="#061b14" stroke="#d4af37" strokeOpacity="0.6" strokeWidth="1" />
            <polygon points="315,70 345,58 315,46 285,58" fill="url(#goldFacet)" stroke="#e6cb7a" strokeWidth="1" />
          </g>
        </svg>
      </div>

      {/* Curriculum Track Switcher */}
      <div
        role="tablist"
        aria-label="Islamic Business Academy tracks"
        className="flex flex-wrap gap-1.5"
      >
        {BUSINESS_TRACKS.map((item) => {
          const isSelected = item.id === track.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                isSelected
                  ? 'bg-[#d4af37] text-[#041510]'
                  : 'border border-[#d4af37]/20 bg-[#041510]/60 text-[#b7c6bd] hover:border-[#d4af37]/45 hover:text-[#f4f1e8]'
              }`}
            >
              {item.index}. {item.title.split(' ')[0]}
            </button>
          );
        })}
      </div>

      {/* Active Track Detail */}
      <div className="mt-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="font-display text-2xl font-semibold text-[#f4f1e8]">
            {track.title}
          </h4>
          <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#e6cb7a]">
            {track.arabicTerm}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-[#b7c6bd]">{track.summary}</p>

        <ul className="space-y-2 border-t border-[#d4af37]/15 pt-4 text-xs text-[#d5dfd8]">
          {track.principles.map((p, idx) => (
            <li key={p} className="flex items-start gap-2.5">
              <span className="font-medium text-[#d4af37] tabular-nums">0{idx + 1}.</span>
              <span className="leading-relaxed">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
