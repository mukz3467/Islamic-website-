import { useState } from 'react';
import { Menu, Smartphone, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Web App', href: '#/app' },
  { label: 'Features', href: '#features' },
  { label: 'Academies', href: '#academies' },
  { label: 'Download', href: '#download' },
] as const;

interface NavbarProps {
  onInstallApp: () => void;
  isInstalled?: boolean;
}

export default function Navbar({ onInstallApp, isInstalled = false }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#d4af37]/15 bg-[#041510]/95">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#overview"
          className="font-display text-2xl font-semibold tracking-tight text-[#f4f1e8] whitespace-nowrap shrink-0 transition-colors hover:text-[#e6cb7a]"
        >
          Noor-e-Hidayat
        </a>

        {/* Zone 2: 4 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#b7c6bd]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#f4f1e8] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#d4af37] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (1-Tap Install App) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onInstallApp}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-[#d4af37] px-4 py-2 text-xs font-semibold text-[#041510] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e6cb7a]"
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isInstalled ? 'Open App' : 'Install App'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#d4af37]/25 text-[#f4f1e8] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#d4af37]/15 bg-[#041510] px-6 py-5 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base font-medium text-[#d5dfd8] transition-colors hover:text-[#e6cb7a]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onInstallApp();
              }}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#041510] transition-colors hover:bg-[#e6cb7a]"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>{isInstalled ? 'Open Installed App' : 'Install App (1-Tap)'}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
