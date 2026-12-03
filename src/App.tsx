import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Globe,
  Smartphone,
  X,
} from 'lucide-react';
import Navbar from './components/Navbar';
import HeroCanvas3D from './components/HeroCanvas3D';
import QiblaCompass3D from './components/QiblaCompass3D';
import AppScreenshot3D from './components/AppScreenshot3D';
import HybridAppShell, { type HybridRoute } from './app/HybridAppShell';
import { isAndroidNativeHost } from './bridge/nativeBridge';
import { usePWAInstall } from './hooks/usePWA';
import {
  APP_SCREENS,
  BUSINESS_TRACKS,
  DAILY_DUAS,
  GLOBAL_CITIES,
  OFFICIAL_DOWNLOAD_URL,
  OFFICIAL_RELEASES_PAGE_URL,
  PILGRIMAGE_STAGES,
  QURAN_PREVIEWS,
  VISUAL_ASSETS,
  calculateQiblaMetrics,
} from './data/content';

const VALID_APP_ROUTES: HybridRoute[] = [
  'home',
  'quran',
  'prayer',
  'mosques',
  'duas',
  'academies',
  'hajj',
  'settings',
];

function parseAppRouteFromHash(hash: string): HybridRoute | null {
  if (!hash.startsWith('#/app')) return null;
  const sub = hash.replace(/^#\/app\/?/, '').split('?')[0].toLowerCase();
  if (!sub) return 'home';
  return VALID_APP_ROUTES.includes(sub as HybridRoute) ? (sub as HybridRoute) : 'home';
}

export default function App() {
  const [appRoute, setAppRoute] = useState<HybridRoute | null>(() => {
    if (typeof window === 'undefined') return null;
    const parsed = parseAppRouteFromHash(window.location.hash);
    if (parsed) return parsed;
    const isStandalonePwa =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    return isAndroidNativeHost() || isStandalonePwa ? 'home' : null;
  });
  const [selectedQuranId, setSelectedQuranId] = useState(QURAN_PREVIEWS[0].id);
  const [selectedCityId, setSelectedCityId] = useState(GLOBAL_CITIES[0].id);
  const [prayerViewMode, setPrayerViewMode] = useState<'screenshot' | 'compass'>('screenshot');
  const [selectedDuaId, setSelectedDuaId] = useState(DAILY_DUAS[0].id);
  const [selectedTrackId, setSelectedTrackId] = useState(BUSINESS_TRACKS[0].id);
  const [selectedPilgrimageId, setSelectedPilgrimageId] = useState(PILGRIMAGE_STAGES[0].id);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showInstallNotice, setShowInstallNotice] = useState(false);
  const [showOneTapGuideModal, setShowOneTapGuideModal] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseAppRouteFromHash(window.location.hash);
      if (parsed) {
        setAppRoute(parsed);
      } else if (!isAndroidNativeHost()) {
        setAppRoute(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateApp = (next: HybridRoute) => {
    const targetHash = next === 'home' ? '#/app' : `#/app/${next}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setAppRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const exitToLanding = () => {
    if (window.location.hash.startsWith('#/app')) {
      window.location.hash = '#overview';
    }
    setAppRoute(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOneTapInstall = async () => {
    if (isInstalled) {
      navigateApp('home');
      return;
    }
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        navigateApp('home');
        return;
      }
    }
    setShowOneTapGuideModal(true);
  };

  const activeQuran =
    QURAN_PREVIEWS.find((item) => item.id === selectedQuranId) ?? QURAN_PREVIEWS[0];
  const activeCity =
    GLOBAL_CITIES.find((c) => c.id === selectedCityId) ?? GLOBAL_CITIES[0];
  const qiblaMetrics = calculateQiblaMetrics(activeCity.lat, activeCity.lon);
  const activeDua =
    DAILY_DUAS.find((d) => d.id === selectedDuaId) ?? DAILY_DUAS[0];
  const activeTrack =
    BUSINESS_TRACKS.find((t) => t.id === selectedTrackId) ?? BUSINESS_TRACKS[0];
  const activeStage =
    PILGRIMAGE_STAGES.find((s) => s.id === selectedPilgrimageId) ?? PILGRIMAGE_STAGES[0];

  const openLightboxBySrc = (src: string) => {
    const idx = APP_SCREENS.findIndex((item) => item.src === src);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % APP_SCREENS.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + APP_SCREENS.length) % APP_SCREENS.length,
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex]);

  const activeLightboxScreen =
    lightboxIndex !== null ? APP_SCREENS[lightboxIndex] : null;

  if (appRoute !== null) {
    return (
      <HybridAppShell
        route={appRoute}
        onNavigate={navigateApp}
        onExitToLanding={exitToLanding}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#041510] text-[#f4f1e8]">
      <Navbar onInstallApp={handleOneTapInstall} isInstalled={isInstalled} />

      <main>
        {/* ================================================================
            HERO SECTION — Live 3D Ambient Astrolabe + Straight Square Showcase
           ================================================================ */}
        <section
          id="overview"
          className="relative overflow-hidden border-b border-[#d4af37]/15 bg-gradient-to-b from-[#061e16] via-[#041510] to-[#041510]"
        >
          {/* Ambient Three.js WebGL Golden Astrolabe & Lantern Motes Depth Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-50 lg:w-[58%]"
          >
            <HeroCanvas3D />
          </div>

          {/* Measured Emerald Vignette for Text Legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041510]/95 via-[#041510]/70 to-transparent"
          />

          <div className="relative z-10 mx-auto max-w-[1200px] px-6 py-16 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {/* Left Column: Editorial Headline & Primary Actions */}
              <div className="lg:col-span-6">
                <p className="text-sm font-medium text-[#e6cb7a]">
                  Noor-e-Hidayat · Official Android Application
                </p>

                <h1 className="font-display mt-4 max-w-xl text-[clamp(2.55rem,5vw,4.25rem)] font-semibold leading-[1.06] tracking-tight text-[#f4f1e8]">
                  Discover the Beauty of Islam
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-[#d0dcd4] sm:text-lg">
                  Noor-e-Hidayat unites the Holy Quran with translation and tafseer, live GPS
                  prayer times, 3D satellite mosque finder, digital Tasbeeh, authentic duas and
                  hadith, Islamic Business Academy, Seerah, and Hajj &amp; Umrah guidance in one
                  calm, offline-ready Android app.
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleOneTapInstall}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-md bg-[#d4af37] px-7 py-3.5 text-sm font-semibold text-[#041510] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e6cb7a]"
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span>{isInstalled ? 'Open Installed App' : 'Install App (1-Tap)'}</span>
                  </button>

                  <a
                    href={OFFICIAL_DOWNLOAD_URL}
                    download="Noor-e-Hidayat.apk"
                    rel="noopener noreferrer"
                    onClick={() => setShowInstallNotice(true)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#d4af37] bg-[#082018] px-6 py-3.5 text-sm font-semibold text-[#e6cb7a] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0d2d22] hover:text-[#f4f1e8]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Android APK</span>
                  </a>

                  <a
                    href="#features"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#d4af37]/35 bg-[#041510]/75 px-5 py-3.5 text-sm font-medium text-[#f4f1e8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#d4af37] hover:bg-[#082018]"
                  >
                    <span>Explore Features</span>
                    <ArrowDown className="h-4 w-4 text-[#e6cb7a]" aria-hidden="true" />
                  </a>
                </div>

                {/* Unboxed Metadata Line */}
                <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#b7c6bd]">
                  <span>1-Tap Home Screen Icon · No Warning</span>
                  <span aria-hidden="true">·</span>
                  <span>English · اردو · العربية · हिन्दी</span>
                  <span aria-hidden="true">·</span>
                  <span>Auto-Updates · Full Offline APK Available</span>
                </div>
              </div>

              {/* Right Column: Clean, Straight, Upright Square Hero Showcase */}
              <div className="lg:col-span-6">
                <AppScreenshot3D
                  src={VISUAL_ASSETS.homeHub}
                  alt="Noor-e-Hidayat home dashboard featuring the Holy Kaaba and daily prayer summary"
                  caption="Noor-e-Hidayat · Kaaba Banner, Live Prayer Summary & Quick Islamic Hub"
                  size="lg"
                  priority
                  onInspect={() => openLightboxBySrc(VISUAL_ASSETS.homeHub)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            PART I — CORE WORSHIP & REVELATION (Features 01 – 04)
           ================================================================ */}
        <section id="features" className="islamic-lattice-bg py-20 sm:py-28">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#e6cb7a]">Inside Noor-e-Hidayat</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.12] text-[#f4f1e8]">
                Guided by Revelation, Grounded in Every Prayer
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                Every visual below is captured directly from Noor-e-Hidayat—framed cleanly in
                balanced squares so you can preview the real interface at a glance.
              </p>
            </div>

            {/* ------------------------------------------------------------
                01. QURAN WITH TRANSLATION AND TAFSEER
               ------------------------------------------------------------ */}
            <article
              id="quran"
              className="mt-16 grid grid-cols-1 items-center gap-10 border-t border-[#d4af37]/15 pt-14 lg:grid-cols-12 lg:gap-12"
            >
              <div className="lg:col-span-5">
                <AppScreenshot3D
                  src={VISUAL_ASSETS.quranReader}
                  alt="Noor-e-Hidayat Surah Al-Fatihah Quran reader with Arabic verse, English translation, and Translation and Tafseer buttons"
                  caption="1. Al-Fatihah · Translation, Tafseer & Audio Recitation"
                  size="md"
                  onInspect={() => openLightboxBySrc(VISUAL_ASSETS.quranReader)}
                />
              </div>

              <div className="flex flex-col justify-center lg:col-span-7">
                <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
                  01 · Revelation &amp; Understanding
                </p>
                <h3 className="font-display mt-2.5 text-3xl font-semibold text-[#f4f1e8] sm:text-4xl">
                  Quran with Translation and Tafseer
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                  Read every Surah with crisp Arabic Uthmani script, instant verse-by-verse
                  Translation and Tafseer drawers, audio recitation by renowned reciters like
                  Mishary Rashid Alafasy, and one-tap bookmarking and sharing.
                </p>

                {/* Interactive Verse & Tafseer Preview */}
                <div className="mt-7 rounded-xl border border-[#d4af37]/20 bg-[#082018] p-5 sm:p-6">
                  <div
                    role="tablist"
                    aria-label="Sample Quran verses with tafseer"
                    className="flex flex-wrap gap-1.5"
                  >
                    {QURAN_PREVIEWS.map((verse) => {
                      const isActive = verse.id === activeQuran.id;
                      return (
                        <button
                          key={verse.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setSelectedQuranId(verse.id)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#d4af37] text-[#041510]'
                              : 'border border-[#d4af37]/20 text-[#b7c6bd] hover:border-[#d4af37]/50 hover:text-[#f4f1e8]'
                          }`}
                        >
                          {verse.surahName}
                        </button>
                      );
                    })}
                  </div>

                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic mt-5 text-right text-2xl leading-[2] text-[#f4f1e8] sm:text-[1.65rem]"
                  >
                    {activeQuran.arabic}
                  </p>
                  <p className="mt-3 text-sm font-medium text-[#e6cb7a]">
                    “{activeQuran.translation}”{' '}
                    <span className="font-normal text-[#b7c6bd]">
                      ({activeQuran.surahName} {activeQuran.reference})
                    </span>
                  </p>
                  <p className="mt-3 border-t border-[#d4af37]/15 pt-3 text-xs leading-relaxed text-[#b7c6bd]">
                    {activeQuran.tafseerNote}
                  </p>
                </div>
              </div>
            </article>

            {/* ------------------------------------------------------------
                02. PRAYER TIMES AND QIBLA FINDER
               ------------------------------------------------------------ */}
            <article
              id="prayer-qibla"
              className="mt-20 grid grid-cols-1 items-center gap-10 border-t border-[#d4af37]/15 pt-14 lg:grid-cols-12 lg:gap-12"
            >
              <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-7">
                <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
                  02 · Precision Timing &amp; Orientation
                </p>
                <h3 className="font-display mt-2.5 text-3xl font-semibold text-[#f4f1e8] sm:text-4xl">
                  Prayer Times and Qibla Finder
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                  Stay on time for every Salah with Auto GPS Fix, live countdowns to the next
                  obligatory prayer, integrated Hijri dates, individual Adhan notification toggles,
                  and a precision Qibla compass aligned directly toward the Holy Kaaba.
                </p>

                {/* View Mode Switcher: Real App Screenshot vs Interactive 3D Qibla Compass */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Prayer Times and Qibla view switcher"
                    className="inline-flex rounded-md border border-[#d4af37]/25 bg-[#082018] p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={prayerViewMode === 'screenshot'}
                      onClick={() => setPrayerViewMode('screenshot')}
                      className={`rounded px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        prayerViewMode === 'screenshot'
                          ? 'bg-[#d4af37] text-[#041510]'
                          : 'text-[#b7c6bd] hover:text-[#f4f1e8]'
                      }`}
                    >
                      App Screen
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={prayerViewMode === 'compass'}
                      onClick={() => setPrayerViewMode('compass')}
                      className={`rounded px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        prayerViewMode === 'compass'
                          ? 'bg-[#d4af37] text-[#041510]'
                          : 'text-[#b7c6bd] hover:text-[#f4f1e8]'
                      }`}
                    >
                      3D Qibla Compass
                    </button>
                  </div>
                </div>

                {/* Global City Qibla & Sample Schedule Reference */}
                <div className="mt-5 rounded-xl border border-[#d4af37]/20 bg-[#082018] p-5">
                  <div
                    role="tablist"
                    aria-label="Select city for Qibla direction preview"
                    className="flex flex-wrap gap-1.5"
                  >
                    {GLOBAL_CITIES.map((city) => {
                      const active = city.id === activeCity.id;
                      return (
                        <button
                          key={city.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setSelectedCityId(city.id);
                            setPrayerViewMode('compass');
                          }}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-[#d4af37] text-[#041510]'
                              : 'border border-[#d4af37]/20 bg-[#041510]/60 text-[#b7c6bd] hover:border-[#d4af37]/50 hover:text-[#f4f1e8]'
                          }`}
                        >
                          {city.city}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#d4af37]/15 pb-3.5 text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-[#f4f1e8]">
                      <Compass className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
                      <span>
                        {activeCity.city}, {activeCity.country}
                      </span>
                    </span>
                    <span className="text-[#e6cb7a] tabular-nums">
                      {qiblaMetrics.bearingDeg}° {qiblaMetrics.cardinal} ·{' '}
                      {qiblaMetrics.distanceKm.toLocaleString()} km to Makkah
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-5 gap-2 text-center">
                    {(
                      Object.entries(activeCity.times) as [
                        keyof typeof activeCity.times,
                        string,
                      ][]
                    ).map(([prayer, time]) => (
                      <div
                        key={prayer}
                        className="rounded-md bg-[#041510]/65 px-2 py-2.5"
                      >
                        <p className="text-[11px] text-[#b7c6bd]">{prayer}</p>
                        <p className="mt-1 text-sm font-semibold text-[#f4f1e8] tabular-nums">
                          {time}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-5">
                {prayerViewMode === 'screenshot' ? (
                  <AppScreenshot3D
                    src={VISUAL_ASSETS.prayerTimes}
                    alt="Noor-e-Hidayat Prayer Times screen with Auto GPS Fix, Hijri date, and live countdown timer"
                    caption="Auto GPS Fix · Live Countdown, Hijri Date & Adhan Alerts"
                    size="md"
                    onInspect={() => openLightboxBySrc(VISUAL_ASSETS.prayerTimes)}
                  />
                ) : (
                  <div className="mx-auto aspect-square w-full max-w-[440px]">
                    <QiblaCompass3D
                      bearingDeg={qiblaMetrics.bearingDeg}
                      cityLabel={activeCity.city}
                    />
                  </div>
                )}
              </div>
            </article>

            {/* ------------------------------------------------------------
                03. MOSQUE FINDER (2D / 3D Satellite Map)
               ------------------------------------------------------------ */}
            <article
              id="mosque-finder"
              className="mt-20 grid grid-cols-1 items-center gap-10 border-t border-[#d4af37]/15 pt-14 lg:grid-cols-12 lg:gap-12"
            >
              <div className="lg:col-span-5">
                <AppScreenshot3D
                  src={VISUAL_ASSETS.mosqueFinder}
                  alt="Noor-e-Hidayat Mosque Finder featuring 3D satellite map view and OpenStreetMap mosque discovery"
                  caption="Mosque Finder · 2D & 3D Satellite Map with Visible Area Search"
                  size="md"
                  onInspect={() => openLightboxBySrc(VISUAL_ASSETS.mosqueFinder)}
                />
              </div>

              <div className="flex flex-col justify-center lg:col-span-7">
                <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
                  03 · Community &amp; Congregation
                </p>
                <h3 className="font-display mt-2.5 text-3xl font-semibold text-[#f4f1e8] sm:text-4xl">
                  Mosque Finder
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                  Explore nearby mosques with an interactive 2D and 3D Satellite map powered by
                  OpenStreetMap. Search any city or neighborhood, scan the visible map area with a
                  single tap, and switch seamlessly between map and list views.
                </p>

                <dl className="mt-8 grid grid-cols-1 gap-6 border-t border-[#d4af37]/15 pt-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-semibold text-[#f4f1e8]">
                      2D &amp; 3D Satellite Perspective
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-[#b7c6bd]">
                      Toggle instantly between crisp 2D street maps and tilted 3D satellite views to
                      orient yourself around nearby masajid.
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-[#f4f1e8]">
                      Search Visible Area &amp; Cities
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-[#b7c6bd]">
                      Find mosques around your live GPS location or look ahead in any destination
                      city before traveling.
                    </dd>
                  </div>
                </dl>
              </div>
            </article>

            {/* ------------------------------------------------------------
                04. DAILY DUAS, HADITH & DIGITAL TASBEEH (Dual Square Pair)
               ------------------------------------------------------------ */}
            <article
              id="duas-hadith"
              className="mt-20 grid grid-cols-1 items-center gap-10 border-t border-[#d4af37]/15 pt-14 lg:grid-cols-12 lg:gap-12"
            >
              <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-5">
                <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
                  04 · Remembrance &amp; Prophetic Wisdom
                </p>
                <h3 className="font-display mt-2.5 text-3xl font-semibold text-[#f4f1e8] sm:text-4xl">
                  Daily Duas, Hadith &amp; Tasbeeh
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                  Access curated Hadith collections, authentic daily Duas, and a tactile 33-bead
                  emerald and gold Tasbeeh counter with target presets (33, 34, 99, 100, 500), plus
                  Qibla, Zakat Calculator, Hijri Calendar, and Islamic Podcasts.
                </p>

                {/* Interactive Authentic Dua Reader */}
                <div className="mt-7 rounded-xl border border-[#d4af37]/20 bg-[#082018] p-5">
                  <div
                    role="tablist"
                    aria-label="Daily Dua categories"
                    className="flex flex-wrap gap-1.5"
                  >
                    {DAILY_DUAS.map((dua) => {
                      const active = dua.id === activeDua.id;
                      return (
                        <button
                          key={dua.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedDuaId(dua.id)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-[#d4af37] text-[#041510]'
                              : 'border border-[#d4af37]/20 text-[#b7c6bd] hover:border-[#d4af37]/50 hover:text-[#f4f1e8]'
                          }`}
                        >
                          {dua.category}
                        </button>
                      );
                    })}
                  </div>

                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic mt-4 text-right text-xl leading-[2] text-[#f4f1e8]"
                  >
                    {activeDua.arabic}
                  </p>
                  <p className="mt-2 text-xs italic text-[#e6cb7a]/90">
                    {activeDua.transliteration}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#d5dfd8]">
                    “{activeDua.translation}”
                  </p>
                  <p className="mt-3 border-t border-[#d4af37]/15 pt-2.5 text-xs text-[#b7c6bd]">
                    {activeDua.source}
                  </p>
                </div>
              </div>

              <div className="order-1 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:order-2 lg:col-span-7">
                <AppScreenshot3D
                  src={VISUAL_ASSETS.moreToolsOne}
                  alt="Noor-e-Hidayat Hadith Collection, Islamic Duas, Tasbeeh Counter, and Prayer Times cards"
                  caption="Hadith Collection & Islamic Duas"
                  size="sm"
                  onInspect={() => openLightboxBySrc(VISUAL_ASSETS.moreToolsOne)}
                />
                <AppScreenshot3D
                  src={VISUAL_ASSETS.tasbeehCounter}
                  alt="Noor-e-Hidayat interactive 33-bead emerald and gold Tasbeeh Counter"
                  caption="Interactive 33-Bead Tasbeeh Counter"
                  size="sm"
                  onInspect={() => openLightboxBySrc(VISUAL_ASSETS.tasbeehCounter)}
                />
              </div>
            </article>
          </div>
        </section>

        {/* ================================================================
            PART II — ISLAMIC ACADEMIES (Features 05 & 06)
           ================================================================ */}
        <section
          id="academies"
          className="border-t border-[#d4af37]/15 bg-[#061c15] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#e6cb7a]">Structured Islamic Education</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.12] text-[#f4f1e8]">
                Two Dedicated Academies for Lifelong Knowledge
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                Built for deep, structured learning—combining an offline Islamic Business Academy
                with Quranic Tajweed education and multilingual tafseer series.
              </p>
            </div>

            {/* ------------------------------------------------------------
                05. ISLAMIC BUSINESS ACADEMY
               ------------------------------------------------------------ */}
            <article
              id="business-academy"
              className="mt-16 grid grid-cols-1 items-center gap-10 border-t border-[#d4af37]/15 pt-14 lg:grid-cols-12 lg:gap-12"
            >
              <div className="lg:col-span-5">
                <AppScreenshot3D
                  src={VISUAL_ASSETS.businessAcademy}
                  alt="Noor-e-Hidayat Islamic Business Academy screen showing Curriculum, 14 Contracts, 30 Sectors, and Level 1 Modules"
                  caption="Business Academy · 100% Offline · 14 Contracts & 30 Sectors"
                  size="md"
                  onInspect={() => openLightboxBySrc(VISUAL_ASSETS.businessAcademy)}
                />
              </div>

              <div className="flex flex-col justify-center lg:col-span-7">
                <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
                  05 · Ethical Commerce &amp; Muamalat
                </p>
                <h3 className="font-display mt-2.5 text-3xl font-semibold text-[#f4f1e8] sm:text-4xl">
                  Islamic Business Academy
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                  Master Halal entrepreneurship and Islamic commercial ethics completely offline
                  with verified scholarly sources—covering progressive Level 1–3 curricula, 14
                  classical Islamic contracts, and 30 real-world industry sectors.
                </p>

                {/* Interactive Track Explorer */}
                <div className="mt-7 rounded-xl border border-[#d4af37]/20 bg-[#082018] p-5 sm:p-6">
                  <div
                    role="tablist"
                    aria-label="Islamic Business Academy tracks"
                    className="flex flex-wrap gap-1.5"
                  >
                    {BUSINESS_TRACKS.map((item) => {
                      const isSelected = item.id === activeTrack.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setSelectedTrackId(item.id)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-[#d4af37] text-[#041510]'
                              : 'border border-[#d4af37]/20 bg-[#041510]/60 text-[#b7c6bd] hover:border-[#d4af37]/45 hover:text-[#f4f1e8]'
                          }`}
                        >
                          {item.index}. {item.title}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-2xl font-semibold text-[#f4f1e8]">
                        {activeTrack.title}
                      </h4>
                      <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#e6cb7a]">
                        {activeTrack.arabicTerm}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#b7c6bd]">
                      {activeTrack.summary}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-[#d4af37]/15 pt-4 text-xs text-[#d5dfd8]">
                      {activeTrack.principles.map((p, idx) => (
                        <li key={p} className="flex items-start gap-2.5">
                          <span className="font-medium text-[#d4af37] tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>

            {/* ------------------------------------------------------------
                06. QURAN LEARNING ACADEMY & TAFSEER SERIES
               ------------------------------------------------------------ */}
            <article
              id="quran-academy"
              className="mt-20 grid grid-cols-1 items-center gap-10 border-t border-[#d4af37]/15 pt-14 lg:grid-cols-12 lg:gap-12"
            >
              <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-7">
                <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
                  06 · Recitation, Tajweed &amp; Multilingual Lectures
                </p>
                <h3 className="font-display mt-2.5 text-3xl font-semibold text-[#f4f1e8] sm:text-4xl">
                  Quran Learning Academy
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                  Strengthen your recitation through Taleem-ul-Quran &amp; Tajweed lessons directly
                  from the app dashboard, complemented by long-form Quran Tafseer lectures,
                  Stories of the Prophets (قصص الانبیاء), and Sahabah series in Urdu, English, and
                  Arabic.
                </p>

                <dl className="mt-7 space-y-4 border-t border-[#d4af37]/15 pt-6">
                  <div>
                    <dt className="text-sm font-semibold text-[#f4f1e8]">
                      Taleem-ul-Quran &amp; Tajweed Foundations
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#b7c6bd]">
                      Guided pronunciation, Makharij, and progressive Tajweed lessons structured for
                      learners of every age.
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-[#f4f1e8]">
                      Urdu · English · Arabic Video &amp; Lecture Library
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#b7c6bd]">
                      Filter curated Quran Tafseer lectures and Prophetic history series effortlessly
                      by language and keyword.
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-5">
                <AppScreenshot3D
                  src={VISUAL_ASSETS.storiesLectures}
                  alt="Noor-e-Hidayat Stories of the Prophets and Quran Tafseer Lectures in Urdu, English, and Arabic"
                  caption="Urdu · English · Arabic · Quran Tafseer & Prophetic Series"
                  size="md"
                  onInspect={() => openLightboxBySrc(VISUAL_ASSETS.storiesLectures)}
                />
              </div>
            </article>
          </div>
        </section>

        {/* ================================================================
            PART III — SEERAH & HAJJ / UMRAH GUIDANCE (Features 07 & 08)
           ================================================================ */}
        <section id="guidance" className="border-t border-[#d4af37]/15 py-20 sm:py-28">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#e6cb7a]">Prophetic Heritage &amp; Pilgrimage</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.12] text-[#f4f1e8]">
                Walking in the Light of Madinah and Makkah
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                Connect with the Seerah of Prophet Muhammad ﷺ, follow Live Makkah &amp; Madinah
                broadcasts, and prepare every step of Hajj and Umrah with calm clarity.
              </p>
            </div>

            {/* ------------------------------------------------------------
                07. SEERAH AND ISLAMIC GUIDANCE
               ------------------------------------------------------------ */}
            <article
              id="seerah"
              className="mt-16 grid grid-cols-1 items-center gap-10 border-t border-[#d4af37]/15 pt-14 lg:grid-cols-12 lg:gap-12"
            >
              <div className="lg:col-span-5">
                <AppScreenshot3D
                  src={VISUAL_ASSETS.moreToolsTwo}
                  alt="Noor-e-Hidayat modules featuring Asma-ul-Husna, Hajj & Umrah Guide, Mosque Finder, and Seerah of Prophet Muhammad"
                  caption="Seerah of Prophet Muhammad ﷺ, Hajj & Umrah & Asma-ul-Husna"
                  size="md"
                  onInspect={() => openLightboxBySrc(VISUAL_ASSETS.moreToolsTwo)}
                />
              </div>

              <div className="flex flex-col justify-center lg:col-span-7">
                <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
                  07 · Prophetic Biography &amp; Daily Guidance
                </p>
                <h3 className="font-display mt-2.5 text-3xl font-semibold text-[#f4f1e8] sm:text-4xl">
                  Seerah and Islamic Guidance
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                  Study the complete Seerah of Prophet Muhammad ﷺ alongside dedicated companions for
                  Ramadan, Asma-ul-Husna (the 99 Names of Allah), Stories of the Prophets,
                  Bookmarks, and a Missed Salah Tracker to maintain spiritual consistency year-round.
                </p>

                <div className="mt-7 grid grid-cols-1 gap-5 border-t border-[#d4af37]/15 pt-6 text-sm sm:grid-cols-2">
                  <div>
                    <p className="font-semibold text-[#f4f1e8]">Seerah &amp; Prophetic Stories</p>
                    <p className="mt-1 leading-relaxed text-[#b7c6bd]">
                      Explore the Makkan and Madinan chapters of the Seerah and lessons from the
                      lives of all Prophets.
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#f4f1e8]">Ramadan &amp; Salah Stewardship</p>
                    <p className="mt-1 leading-relaxed text-[#b7c6bd]">
                      Reflect on Asma-ul-Husna, track missed prayers responsibly, and prepare for
                      blessed days with the Ramadan Companion.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* ------------------------------------------------------------
                08. HAJJ AND UMRAH GUIDANCE
               ------------------------------------------------------------ */}
            <article
              id="hajj-umrah"
              className="mt-20 border-t border-[#d4af37]/15 pt-14"
            >
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="order-2 lg:order-1 lg:col-span-7">
                  <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
                    08 · The Sacred Journey
                  </p>
                  <h3 className="font-display mt-2.5 text-3xl font-semibold text-[#f4f1e8] sm:text-4xl lg:text-5xl">
                    Hajj and Umrah Guidance
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-[#b7c6bd]">
                    Prepare every ritual of Umrah and Hajj with step-by-step explanations, Miqat
                    guidance, authentic duas, and direct access to Live Makkah &amp; Madinah from
                    the Noor-e-Hidayat home screen.
                  </p>

                  {/* Interactive 4-Stage Pilgrimage Ritual Companion */}
                  <div className="mt-7 rounded-xl border border-[#d4af37]/20 bg-[#082018] p-6">
                    <div
                      role="tablist"
                      aria-label="Hajj and Umrah pilgrimage stages"
                      className="flex flex-wrap gap-2 border-b border-[#d4af37]/15 pb-4"
                    >
                      {PILGRIMAGE_STAGES.map((stage) => {
                        const selected = stage.id === activeStage.id;
                        return (
                          <button
                            key={stage.id}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => setSelectedPilgrimageId(stage.id)}
                            className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                              selected
                                ? 'bg-[#d4af37] text-[#041510]'
                                : 'border border-[#d4af37]/20 bg-[#041510]/55 text-[#b7c6bd] hover:border-[#d4af37]/50 hover:text-[#f4f1e8]'
                            }`}
                          >
                            {stage.step} · {stage.title.split(' ')[0]}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <h4 className="font-display text-2xl font-semibold text-[#f4f1e8]">
                          {activeStage.title}
                        </h4>
                        <span dir="rtl" lang="ar" className="font-arabic text-xl text-[#e6cb7a]">
                          {activeStage.arabic}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#b7c6bd]">
                        {activeStage.description}
                      </p>
                      <ul className="mt-4 space-y-2 border-t border-[#d4af37]/15 pt-4 text-sm text-[#d5dfd8]">
                        {activeStage.checklist.map((item, index) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span className="text-xs font-medium text-[#d4af37] tabular-nums">
                              0{index + 1}.
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="order-1 lg:order-2 lg:col-span-5">
                  <AppScreenshot3D
                    src={VISUAL_ASSETS.homeHub}
                    alt="Noor-e-Hidayat home screen with Holy Kaaba backdrop and daily prayer summary"
                    caption="Holy Kaaba & Live Makkah & Madinah · Direct Access on Home"
                    size="md"
                    onInspect={() => openLightboxBySrc(VISUAL_ASSETS.homeHub)}
                  />
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* ================================================================
            COMPLETE APP SCREEN GALLERY (All 9 Clean 1:1 Square Screens)
           ================================================================ */}
        <section
          id="gallery"
          className="border-t border-[#d4af37]/15 bg-[#061c15] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="text-sm font-medium text-[#e6cb7a]">Complete App Preview</p>
                <h2 className="font-display mt-2 text-[clamp(1.9rem,3.2vw,2.8rem)] font-semibold leading-[1.12] text-[#f4f1e8]">
                  Explore Every Screen of Noor-e-Hidayat
                </h2>
              </div>
              <p className="text-xs text-[#b7c6bd]">
                Select any square card to inspect the full clean screen
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {APP_SCREENS.map((screen, index) => (
                <button
                  key={screen.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#d4af37]/20 bg-[#041510] p-3 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#d4af37]/55"
                >
                  <div className="aspect-square w-full overflow-hidden rounded-lg bg-[#03100c]">
                    <img
                      src={screen.src}
                      alt={screen.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-3 truncate text-sm font-medium text-[#f4f1e8]">
                    {screen.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#b7c6bd]">
                    {screen.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            OFFICIAL ANDROID RELEASE — DOWNLOAD SECTION
           ================================================================ */}
        <section
          id="download"
          className="border-t border-[#d4af37]/20 bg-gradient-to-b from-[#082018] to-[#041510] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[960px] px-6 text-center">
            <p className="text-sm font-medium text-[#e6cb7a]">
              Official Android Release · Direct from GitHub
            </p>
            <h2 className="font-display mt-3 text-[clamp(2.1rem,4vw,3.35rem)] font-semibold leading-[1.1] text-[#f4f1e8]">
              Begin Your Journey with Noor-e-Hidayat
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#b7c6bd]">
              Install Noor-e-Hidayat directly to your phone&apos;s home screen in one tap with
              automatic updates and no Android security warning—or download the full offline
              Android APK (124 MB) directly from GitHub.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleOneTapInstall}
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-md bg-[#d4af37] px-8 py-3.5 text-sm font-semibold text-[#041510] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e6cb7a]"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>{isInstalled ? 'Open Installed App' : 'Install App (1-Tap · No Warning)'}</span>
              </button>
              <a
                href={OFFICIAL_DOWNLOAD_URL}
                download="Noor-e-Hidayat.apk"
                rel="noopener noreferrer"
                onClick={() => setShowInstallNotice(true)}
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-md border border-[#d4af37]/55 bg-[#041510]/85 px-7 py-3.5 text-sm font-semibold text-[#e6cb7a] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#d4af37] hover:text-[#f4f1e8]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Android APK (124 MB)</span>
              </a>
              <button
                type="button"
                onClick={() => navigateApp('home')}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-md border border-[#d4af37]/30 bg-[#041510]/60 px-6 py-3.5 text-sm font-medium text-[#f4f1e8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#d4af37]"
              >
                <Globe className="h-4 w-4 text-[#e6cb7a]" aria-hidden="true" />
                <span>Open Web App</span>
              </button>
            </div>

            {/* 3-Step Bilingual (English + Urdu) Android APK Installation Guide */}
            <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-[#d4af37]/20 bg-[#041510]/80 p-6 text-left">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#d4af37]/15 pb-3">
                <h3 className="font-display text-xl font-semibold text-[#f4f1e8]">
                  How to Install the Android APK (3 Easy Steps)
                </h3>
                <p dir="rtl" lang="ur" className="font-urdu text-sm text-[#e6cb7a]">
                  اینڈرائیڈ APK انسٹال کرنے کے 3 آسان مرحلے
                </p>
              </div>
              <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <li className="rounded-xl border border-[#d4af37]/15 bg-[#061c15] p-4">
                  <p className="text-xs font-semibold text-[#d4af37] tabular-nums">Step 01</p>
                  <p className="mt-1 text-sm font-medium text-[#f4f1e8]">Tap Download APK</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#b7c6bd]">
                    Tap &ldquo;Download Android APK&rdquo; above to save{' '}
                    <span className="text-[#f4f1e8]">Noor-e-Hidayat.apk</span> directly.
                  </p>
                  <p dir="rtl" lang="ur" className="font-urdu mt-2 text-right text-xs text-[#e6cb7a]">
                    اوپر &ldquo;Download Android APK&rdquo; بٹن دبائیں، فائل سیدھی ڈاؤن لوڈ ہو جائے گی۔
                  </p>
                </li>
                <li className="rounded-xl border border-[#d4af37]/15 bg-[#061c15] p-4">
                  <p className="text-xs font-semibold text-[#d4af37] tabular-nums">Step 02</p>
                  <p className="mt-1 text-sm font-medium text-[#f4f1e8]">Open Downloaded File</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#b7c6bd]">
                    Once downloaded, tap{' '}
                    <span className="text-[#f4f1e8]">Noor-e-Hidayat.apk</span> from your phone&apos;s
                    notification bar (no ZIP extraction needed).
                  </p>
                  <p dir="rtl" lang="ur" className="font-urdu mt-2 text-right text-xs text-[#e6cb7a]">
                    ڈاؤن لوڈ مکمل ہونے پر نوٹیفکیشن میں فائل پر ٹیپ کریں (کوئی ZIP ایکسٹریکٹ نہیں کرنا)۔
                  </p>
                </li>
                <li className="rounded-xl border border-[#d4af37]/15 bg-[#061c15] p-4">
                  <p className="text-xs font-semibold text-[#d4af37] tabular-nums">Step 03</p>
                  <p className="mt-1 text-sm font-medium text-[#f4f1e8]">Allow Once &amp; Install</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#b7c6bd]">
                    If Android asks once, turn on &ldquo;Allow from this source&rdquo; and tap
                    Install. The app icon appears on your home screen.
                  </p>
                  <p dir="rtl" lang="ur" className="font-urdu mt-2 text-right text-xs text-[#e6cb7a]">
                    پہلی بار پوچھے تو &ldquo;Allow&rdquo; آن کریں اور Install دبائیں۔ ایپ آئیکن ہوم اسکرین پر آ جائے گا۔
                  </p>
                </li>
              </ol>
            </div>

            <p className="mt-6 text-xs text-[#b7c6bd]">
              Direct download of{' '}
              <span className="font-medium text-[#f4f1e8]">Noor-e-Hidayat.apk</span> · View
              release details at{' '}
              <a
                href={OFFICIAL_RELEASES_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#e6cb7a] underline underline-offset-4 hover:text-[#f4f1e8]"
              >
                github.com/mukz3467/Noor-e-hidayat-9/releases/latest
              </a>
            </p>
          </div>
        </section>
      </main>

      {/* ================================================================
          QUIET FOOTER
         ================================================================ */}
      <footer className="border-t border-[#d4af37]/15 bg-[#041510] py-12">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center">
          <div>
            <a
              href="#overview"
              className="font-display text-2xl font-semibold text-[#f4f1e8]"
            >
              Noor-e-Hidayat
            </a>
            <p className="mt-1.5 text-xs text-[#b7c6bd]">
              Discover the Beauty of Islam · Android Application
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#b7c6bd]"
          >
            <a href="#quran" className="transition-colors hover:text-[#e6cb7a]">
              Quran &amp; Tafseer
            </a>
            <a href="#prayer-qibla" className="transition-colors hover:text-[#e6cb7a]">
              Prayer &amp; Qibla
            </a>
            <a href="#mosque-finder" className="transition-colors hover:text-[#e6cb7a]">
              Mosque Finder
            </a>
            <a href="#academies" className="transition-colors hover:text-[#e6cb7a]">
              Academies
            </a>
            <a href="#hajj-umrah" className="transition-colors hover:text-[#e6cb7a]">
              Hajj &amp; Umrah
            </a>
            <a
              href={OFFICIAL_RELEASES_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#e6cb7a] transition-colors hover:text-[#f4f1e8]"
            >
              Official Releases
            </a>
          </nav>
        </div>

        <div className="mx-auto mt-8 max-w-[1200px] border-t border-[#d4af37]/10 px-6 pt-6 text-xs text-[#8da397]">
          © {new Date().getFullYear()} Noor-e-Hidayat. All rights reserved.
        </div>
      </footer>

      {/* Direct APK Download & Android Install Notice (English + Urdu) */}
      {showInstallNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-xl border border-[#d4af37]/45 bg-[#061c15] p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#e6cb7a]">
                Downloading Noor-e-Hidayat.apk (124 MB)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#d5dfd8]">
                Tap <strong className="text-[#f4f1e8]">Noor-e-Hidayat.apk</strong> in your
                notification bar when finished. If prompted once, enable &ldquo;Allow from this
                source&rdquo; and tap Install.
              </p>
              <p dir="rtl" lang="ur" className="font-urdu mt-1.5 text-right text-xs text-[#e6cb7a]">
                ڈاؤن لوڈ مکمل ہونے پر فائل پر ٹیپ کریں، پہلی بار Allow آن کریں اور Install دبائیں۔
              </p>
              <a
                href={OFFICIAL_DOWNLOAD_URL}
                download="Noor-e-Hidayat.apk"
                className="mt-2 inline-block text-xs font-medium text-[#e6cb7a] underline underline-offset-4 hover:text-[#f4f1e8]"
              >
                Download didn&apos;t start? Tap here
              </a>
            </div>
            <button
              type="button"
              onClick={() => setShowInstallNotice(false)}
              aria-label="Close download instructions"
              className="rounded-md border border-[#d4af37]/25 p-1 text-[#b7c6bd] hover:border-[#d4af37] hover:text-[#f4f1e8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 1-Tap Home Screen App Install Guide Modal (iOS & Android Fallback) */}
      {showOneTapGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Noor-e-Hidayat App"
          onClick={() => setShowOneTapGuideModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020a07]/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#d4af37]/35 bg-[#061c15] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#d4af37]/15 pb-3.5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#f4f1e8]">
                  Install Noor-e-Hidayat App
                </h2>
                <p dir="rtl" lang="ur" className="font-urdu mt-0.5 text-xs text-[#e6cb7a]">
                  بغیر کسی وارننگ کے سیدھا ایپ آئیکن انسٹال کریں
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOneTapGuideModal(false)}
                aria-label="Close install dialog"
                className="rounded-md border border-[#d4af37]/25 p-1.5 text-[#b7c6bd] hover:border-[#d4af37] hover:text-[#f4f1e8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-[#d5dfd8]">
              {isIOS ? (
                <>
                  <p className="font-medium text-[#e6cb7a]">On iPhone / iPad (Safari):</p>
                  <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed">
                    <li>Tap the Share icon at the bottom of Safari.</li>
                    <li>Select &ldquo;Add to Home Screen&rdquo; and tap &ldquo;Add&rdquo;.</li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="font-medium text-[#e6cb7a]">
                    On Android Chrome / Edge (No APK Warning):
                  </p>
                  <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed">
                    <li>Tap the browser menu (⋮) in the top-right corner.</li>
                    <li>
                      Tap &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo; — the
                      Noor-e-Hidayat icon will appear immediately like any regular app.
                    </li>
                  </ol>
                  <p dir="rtl" lang="ur" className="font-urdu text-right text-xs text-[#e6cb7a]">
                    کروم کے اوپر کونے میں (⋮) مینیو دبائیں اور &ldquo;Install app&rdquo; منتخب کریں — ہوم اسکرین پر سیدھا ایپ آئیکن بن جائے گا۔
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowOneTapGuideModal(false);
                  navigateApp('home');
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#041510] hover:bg-[#e6cb7a]"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>Open Full-Screen App Now</span>
              </button>
              <a
                href={OFFICIAL_DOWNLOAD_URL}
                download="Noor-e-Hidayat.apk"
                rel="noopener noreferrer"
                onClick={() => {
                  setShowOneTapGuideModal(false);
                  setShowInstallNotice(true);
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#d4af37]/35 bg-[#041510]/70 px-5 py-2.5 text-xs font-medium text-[#e6cb7a] hover:border-[#d4af37]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Or Download Android APK (124 MB)</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          FULL-RESOLUTION CLEAN SCREENSHOT LIGHTBOX MODAL
         ================================================================ */}
      {activeLightboxScreen && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxScreen.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020a07]/92 p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-2xl flex-col items-center rounded-2xl border border-[#d4af37]/30 bg-[#061c15] p-5 sm:p-6"
          >
            <div className="flex w-full items-center justify-between gap-4 border-b border-[#d4af37]/15 pb-3.5">
              <div className="min-w-0">
                <p className="truncate font-display text-xl font-semibold text-[#f4f1e8]">
                  {activeLightboxScreen.title}
                </p>
                <p className="truncate text-xs text-[#b7c6bd]">
                  {activeLightboxScreen.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close preview"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/30 text-[#f4f1e8] transition-colors hover:border-[#d4af37] hover:bg-[#082018]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + APP_SCREENS.length) % APP_SCREENS.length,
                  )
                }
                aria-label="Previous screenshot"
                className="mr-3 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/30 bg-[#041510] text-[#e6cb7a] transition-colors hover:border-[#d4af37]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <img
                src={activeLightboxScreen.fullSrc}
                alt={activeLightboxScreen.title}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-auto rounded-2xl border border-[#d4af37]/30 object-contain shadow-2xl"
              />

              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % APP_SCREENS.length)}
                aria-label="Next screenshot"
                className="ml-3 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/30 bg-[#041510] text-[#e6cb7a] transition-colors hover:border-[#d4af37]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-[#b7c6bd] tabular-nums">
              Screen {lightboxIndex + 1} of {APP_SCREENS.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
