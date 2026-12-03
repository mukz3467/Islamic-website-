import { useState } from 'react';
import { Maximize2 } from 'lucide-react';

interface AppScreenshot3DProps {
  src: string;
  alt: string;
  caption?: string;
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
  onInspect?: () => void;
}

const SIZE_CLASSES: Record<NonNullable<AppScreenshot3DProps['size']>, string> = {
  sm: 'w-full max-w-[300px]',
  md: 'w-full max-w-[440px]',
  lg: 'w-full max-w-[490px]',
};

export default function AppScreenshot3D({
  src,
  alt,
  caption,
  size = 'md',
  priority = false,
  onInspect,
}: AppScreenshot3DProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`mx-auto flex flex-col items-center ${SIZE_CLASSES[size]}`}>
      <div className="group relative w-full">
        {/* Soft Emerald-Gold Ambient Studio Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 rounded-3xl bg-radial from-[#d4af37]/16 via-[#0d3b2b]/18 to-transparent opacity-75 blur-xl"
        />

        {/* Straight, Centered, Accurate 1:1 Square Frame */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#d4af37]/30 bg-[#061811] p-2 shadow-[0_24px_55px_-20px_rgba(0,0,0,0.85)] transition-transform duration-200 ease-out group-hover:-translate-y-1">
          <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#041510]">
            {!hasError ? (
              <img
                src={src}
                alt={alt}
                loading={priority ? 'eager' : 'lazy'}
                decoding={priority ? 'sync' : 'async'}
                referrerPolicy="no-referrer"
                onError={() => setHasError(true)}
                className="block h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#0b2e22] to-[#041510] p-6 text-center">
                <p className="font-display text-lg text-[#f4f1e8]">{alt}</p>
              </div>
            )}

            {/* Subtle glass edge definition */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
            />

            {onInspect && (
              <button
                type="button"
                onClick={onInspect}
                aria-label={`View full screen: ${alt}`}
                className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#d4af37]/45 bg-[#041510]/85 text-[#e6cb7a] transition-colors duration-150 hover:border-[#d4af37] hover:bg-[#082018]"
              >
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {caption && (
        <p className="mt-4 text-center text-xs leading-relaxed text-[#b7c6bd]">
          {caption}
        </p>
      )}
    </div>
  );
}
