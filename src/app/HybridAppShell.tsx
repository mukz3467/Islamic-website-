import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Compass,
  Download,
  Globe,
  GraduationCap,
  Heart,
  Home,
  Landmark,
  MapPin,
  RefreshCw,
  Settings,
  Smartphone,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  LANGUAGE_META,
  t,
  type AppLanguage,
} from '../i18n/translations';
import {
  DEFAULT_PREFERENCES,
  listBookmarks,
  listCachedSurahNumbers,
  loadPreferences,
  removeCachedSurah,
  savePreferences,
  toggleBookmark,
  type AppPreferences,
  type BookmarkRecord,
} from '../lib/offlineDb';
import {
  getRuntimeHostInfo,
  isAndroidNativeHost,
  mirrorOfflineToNative,
  stopAudioStream,
} from '../bridge/nativeBridge';
import {
  useOnlineStatus,
  usePWAInstall,
  useServiceWorkerUpdate,
} from '../hooks/usePWA';
import {
  GLOBAL_CITIES,
  OFFICIAL_DOWNLOAD_URL,
  VISUAL_ASSETS,
  calculateQiblaMetrics,
} from '../data/content';
import QuranView from './views/QuranView';
import PrayerMosqueView from './views/PrayerMosqueView';
import DuasTasbeehView from './views/DuasTasbeehView';
import AcademiesHajjView from './views/AcademiesHajjView';

export type HybridRoute =
  | 'home'
  | 'quran'
  | 'prayer'
  | 'mosques'
  | 'duas'
  | 'academies'
  | 'hajj'
  | 'settings';

interface HybridAppShellProps {
  route: HybridRoute;
  onNavigate: (next: HybridRoute) => void;
  onExitToLanding: () => void;
}

const LANGUAGES: AppLanguage[] = ['en', 'ur', 'ar', 'hi'];

export default function HybridAppShell({
  route,
  onNavigate,
  onExitToLanding,
}: HybridAppShellProps) {
  const [prefs, setPrefs] = useState<AppPreferences>(DEFAULT_PREFERENCES);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [cachedSurahs, setCachedSurahs] = useState<number[]>([]);
  const [showIOSInstallModal, setShowIOSInstallModal] = useState(false);
  const [updateCheckMsg, setUpdateCheckMsg] = useState<string | null>(null);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { needRefresh, checking, checkForUpdate, applyUpdate, dismissUpdate } =
    useServiceWorkerUpdate();

  const nativeHost = isAndroidNativeHost();
  const runtimeInfo = getRuntimeHostInfo();
  const lang = prefs.language;
  const dir = LANGUAGE_META[lang].dir;

  // Hydrate persistent preferences, bookmarks, and offline Surahs from IndexedDB
  useEffect(() => {
    let active = true;
    Promise.all([loadPreferences(), listBookmarks(), listCachedSurahNumbers()]).then(
      ([loadedPrefs, loadedBookmarks, surahNums]) => {
        if (!active) return;
        setPrefs(loadedPrefs);
        setBookmarks(loadedBookmarks);
        setCachedSurahs(surahNums);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  // Refresh cached Surah count whenever entering Settings or Home
  useEffect(() => {
    if (route === 'settings' || route === 'home') {
      listCachedSurahNumbers().then(setCachedSurahs);
    }
  }, [route]);

  // Stop active audio if user switches away from audio-capable views to landing
  useEffect(() => {
    return () => {
      stopAudioStream();
    };
  }, []);

  const updatePrefs = (patch: Partial<AppPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      void savePreferences(next);
      mirrorOfflineToNative('app_prefs', next);
      return next;
    });
  };

  const handleToggleBookmark = async (record: BookmarkRecord) => {
    await toggleBookmark(record);
    const updated = await listBookmarks();
    setBookmarks(updated);
    mirrorOfflineToNative('bookmarks', updated);
  };

  const handleRemoveCachedSurah = async (surahNumber: number) => {
    await removeCachedSurah(surahNumber);
    const remaining = await listCachedSurahNumbers();
    setCachedSurahs(remaining);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSInstallModal(true);
    }
  };

  const handleManualUpdateCheck = async () => {
    setUpdateCheckMsg(null);
    const checked = await checkForUpdate();
    setUpdateCheckMsg(
      checked
        ? 'Checked for updates. If a newer build is live, the update banner will appear above.'
        : 'Running in live development or offline mode; automatic updates run on the hosted HTTPS build.',
    );
  };

  const activeCity =
    GLOBAL_CITIES.find((c) => c.id === prefs.selectedCityId) ?? GLOBAL_CITIES[0];
  const qibla = calculateQiblaMetrics(activeCity.lat, activeCity.lon);

  const navItems: Array<{
    id: HybridRoute;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: t('navHome', lang), icon: Home },
    { id: 'quran', label: t('navQuran', lang), icon: BookOpen },
    { id: 'prayer', label: t('navPrayer', lang), icon: Compass },
    { id: 'mosques', label: t('navMosques', lang), icon: MapPin },
    { id: 'duas', label: t('navDuas', lang), icon: Heart },
    { id: 'academies', label: t('navAcademies', lang), icon: GraduationCap },
    { id: 'hajj', label: t('navHajj', lang), icon: Landmark },
    { id: 'settings', label: t('navSettings', lang), icon: Settings },
  ];

  const mobileNavItems = navItems.filter((item) =>
    ['home', 'quran', 'prayer', 'duas', 'academies', 'settings'].includes(item.id),
  );

  return (
    <div
      dir={dir}
      lang={lang}
      className={`min-h-screen bg-[#041510] text-[#f4f1e8] ${
        lang === 'ur' ? 'font-urdu' : ''
      }`}
    >
      {/* Top Application Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#d4af37]/15 bg-[#041510]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            {!nativeHost && (
              <button
                type="button"
                onClick={onExitToLanding}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#d4af37]/25 px-2.5 text-xs font-medium text-[#b7c6bd] transition-colors hover:border-[#d4af37] hover:text-[#f4f1e8]"
                title={t('landingPage', lang)}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t('landingPage', lang)}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="truncate font-display text-xl font-semibold tracking-tight text-[#f4f1e8] hover:text-[#e6cb7a] sm:text-2xl"
            >
              {t('appName', lang)}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact 4-Language Switcher */}
            <div
              role="group"
              aria-label={t('languageTitle', lang)}
              className="hidden sm:inline-flex items-center rounded-md border border-[#d4af37]/25 bg-[#082018] p-0.5"
            >
              {LANGUAGES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => updatePrefs({ language: code })}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    lang === code
                      ? 'bg-[#d4af37] text-[#041510]'
                      : 'text-[#b7c6bd] hover:text-[#f4f1e8]'
                  }`}
                >
                  {LANGUAGE_META[code].nativeLabel}
                </button>
              ))}
            </div>

            {!isInstalled && !nativeHost && (isInstallable || isIOS) && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#d4af37]/40 bg-[#082018] px-3 text-xs font-medium text-[#e6cb7a] transition-colors hover:border-[#d4af37]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">{t('installApp', lang)}</span>
              </button>
            )}

            {!nativeHost && (
              <a
                href={OFFICIAL_DOWNLOAD_URL}
                download="Noor-e-Hidayat.apk"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#d4af37] px-3.5 text-xs font-semibold text-[#041510] transition-colors hover:bg-[#e6cb7a]"
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Download APK</span>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Offline Connectivity Banner */}
      {!isOnline && (
        <div
          role="status"
          className="border-b border-[#d4af37]/30 bg-[#0a2a1f] px-4 py-2.5 text-center text-xs font-medium text-[#e6cb7a]"
        >
          <span className="inline-flex items-center justify-center gap-2">
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('offlineBanner', lang)}</span>
          </span>
        </div>
      )}

      {/* Automatic Web Update Prompt Banner */}
      {needRefresh && (
        <div
          role="alert"
          className="border-b border-[#d4af37]/40 bg-[#123325] px-4 py-2.5 text-xs text-[#f4f1e8]"
        >
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-medium text-[#e6cb7a]">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('updateReady', lang)}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={applyUpdate}
                className="rounded bg-[#d4af37] px-3 py-1 font-semibold text-[#041510] hover:bg-[#e6cb7a]"
              >
                {t('updateNow', lang)}
              </button>
              <button
                type="button"
                onClick={dismissUpdate}
                aria-label="Dismiss update notification"
                className="rounded border border-[#d4af37]/30 p-1 text-[#b7c6bd] hover:text-[#f4f1e8]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workspace Layout: Desktop Sidebar + Main Content */}
      <div className="mx-auto flex max-w-[1320px] gap-6 px-4 pb-24 pt-6 sm:px-6 lg:pb-12">
        {/* Desktop Navigation Sidebar */}
        <aside
          aria-label="Application sections"
          className="hidden w-60 shrink-0 lg:block"
        >
          <nav className="sticky top-24 space-y-1 rounded-2xl border border-[#d4af37]/15 bg-[#061c15] p-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#d4af37] text-[#041510]'
                      : 'text-[#b7c6bd] hover:bg-[#082018] hover:text-[#f4f1e8]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Route Screen */}
        <main className="min-w-0 flex-1">
          {route === 'home' && (
            <section className="space-y-8">
              {/* Hero Welcome Banner */}
              <div className="relative overflow-hidden rounded-2xl border border-[#d4af37]/25 bg-gradient-to-br from-[#08261c] via-[#061c15] to-[#041510] p-6 sm:p-8">
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <p className="text-xs font-medium text-[#e6cb7a]">
                      {t('appSubtitle', lang)}
                    </p>
                    <h1 className="font-display mt-2 text-3xl font-semibold leading-tight text-[#f4f1e8] sm:text-4xl">
                      {t('appName', lang)}
                    </h1>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#b7c6bd]">
                      Read all 114 Surahs in Arabic, Urdu, English, and Hindi, track prayer times
                      and Qibla orientation, discover nearby masajid, and study offline Islamic
                      academies.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate('quran')}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#d4af37] px-5 py-2.5 text-xs font-semibold text-[#041510] hover:bg-[#e6cb7a]"
                      >
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                        <span>{t('navQuran', lang)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('prayer')}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#d4af37]/35 bg-[#041510]/60 px-4 py-2.5 text-xs font-medium text-[#f4f1e8] hover:border-[#d4af37]"
                      >
                        <Compass className="h-4 w-4 text-[#e6cb7a]" aria-hidden="true" />
                        <span>{t('navPrayer', lang)}</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Prayer & Qibla Summary Card */}
                  <div className="rounded-xl border border-[#d4af37]/20 bg-[#041510]/80 p-5 md:col-span-5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#d4af37]/15 pb-3">
                      <span className="text-xs font-semibold text-[#f4f1e8]">
                        {activeCity.city}, {activeCity.country}
                      </span>
                      <span className="text-xs text-[#e6cb7a] tabular-nums">
                        Qibla {qibla.bearingDeg}° {qibla.cardinal}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-5 gap-1.5 text-center">
                      {(
                        Object.entries(activeCity.times) as [
                          keyof typeof activeCity.times,
                          string,
                        ][]
                      ).map(([name, time]) => (
                        <div key={name} className="rounded bg-[#082018] px-1.5 py-2">
                          <p className="text-[10px] text-[#b7c6bd]">{name}</p>
                          <p className="mt-0.5 text-xs font-semibold text-[#f4f1e8] tabular-nums">
                            {time}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-[#b7c6bd]">
                      <span>Saved Offline Surahs: {cachedSurahs.length}</span>
                      <span>Bookmarks: {bookmarks.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature Hub Grid — Uses Verified Cropped App Visuals */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  {
                    route: 'quran' as HybridRoute,
                    title: t('navQuran', lang),
                    desc: '114 Surahs · Arabic, Urdu, English & Hindi with offline save & audio',
                    img: VISUAL_ASSETS.quranReader,
                  },
                  {
                    route: 'prayer' as HybridRoute,
                    title: t('navPrayer', lang),
                    desc: 'GPS location, 3D Qibla compass, Makkah & Madinah Azan previews',
                    img: VISUAL_ASSETS.prayerTimes,
                  },
                  {
                    route: 'mosques' as HybridRoute,
                    title: t('navMosques', lang),
                    desc: 'Find nearby masajid via OpenStreetMap around your location',
                    img: VISUAL_ASSETS.mosqueFinder,
                  },
                  {
                    route: 'duas' as HybridRoute,
                    title: t('navDuas', lang),
                    desc: 'Interactive Tasbeeh counter with haptics & authentic daily Duas',
                    img: VISUAL_ASSETS.tasbeehCounter,
                  },
                  {
                    route: 'academies' as HybridRoute,
                    title: t('navAcademies', lang),
                    desc: 'Islamic Business Academy, Huqooq-ul-Ibad & 328 verified channels',
                    img: VISUAL_ASSETS.businessAcademy,
                  },
                  {
                    route: 'hajj' as HybridRoute,
                    title: t('navHajj', lang),
                    desc: 'Complete 4-language Hajj & Umrah stages, duas & Seerah guidance',
                    img: VISUAL_ASSETS.moreToolsTwo,
                  },
                ].map((tile) => (
                  <button
                    key={tile.route}
                    type="button"
                    onClick={() => onNavigate(tile.route)}
                    className="group flex items-center gap-4 rounded-2xl border border-[#d4af37]/20 bg-[#082018] p-4 text-start transition-all hover:-translate-y-0.5 hover:border-[#d4af37]/55"
                  >
                    <img
                      src={tile.img}
                      alt={tile.title}
                      loading="lazy"
                      className="h-20 w-20 shrink-0 rounded-xl border border-[#d4af37]/25 object-cover"
                    />
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-semibold text-[#f4f1e8] group-hover:text-[#e6cb7a]">
                        {tile.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#b7c6bd]">
                        {tile.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {route === 'quran' && (
            <QuranView
              lang={lang}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              isOnline={isOnline}
            />
          )}

          {route === 'prayer' && (
            <PrayerMosqueView
              lang={lang}
              selectedCityId={prefs.selectedCityId}
              azanMuezzin={prefs.azanMuezzin}
              onChangeCity={(selectedCityId) => updatePrefs({ selectedCityId })}
              onChangeMuezzin={(azanMuezzin) => updatePrefs({ azanMuezzin })}
              isOnline={isOnline}
              initialFocus="prayer"
            />
          )}

          {route === 'mosques' && (
            <PrayerMosqueView
              lang={lang}
              selectedCityId={prefs.selectedCityId}
              azanMuezzin={prefs.azanMuezzin}
              onChangeCity={(selectedCityId) => updatePrefs({ selectedCityId })}
              onChangeMuezzin={(azanMuezzin) => updatePrefs({ azanMuezzin })}
              isOnline={isOnline}
              initialFocus="mosques"
            />
          )}

          {route === 'duas' && (
            <DuasTasbeehView
              lang={lang}
              prefs={prefs}
              onUpdatePrefs={updatePrefs}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {route === 'academies' && (
            <AcademiesHajjView
              lang={lang}
              initialTab="business"
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {route === 'hajj' && (
            <AcademiesHajjView
              lang={lang}
              initialTab="hajj"
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {route === 'settings' && (
            <section className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#f4f1e8]">
                  {t('navSettings', lang)}
                </h1>
                <p className="mt-1 text-sm text-[#b7c6bd]">
                  Manage language, saved bookmarks, offline Surahs, and hybrid updates.
                </p>
              </div>

              {/* Language Selector */}
              <div className="rounded-2xl border border-[#d4af37]/20 bg-[#082018] p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#f4f1e8]">
                  <Globe className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
                  <span>{t('languageTitle', lang)}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {LANGUAGES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => updatePrefs({ language: code })}
                      className={`min-h-[44px] rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                        lang === code
                          ? 'bg-[#d4af37] text-[#041510]'
                          : 'border border-[#d4af37]/25 bg-[#041510]/60 text-[#d5dfd8] hover:border-[#d4af37]'
                      }`}
                    >
                      {LANGUAGE_META[code].nativeLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Saved Bookmarks */}
              <div className="rounded-2xl border border-[#d4af37]/20 bg-[#082018] p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#f4f1e8]">
                    <Bookmark className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
                    <span>
                      {t('bookmarksTitle', lang)} ({bookmarks.length})
                    </span>
                  </div>
                </div>
                {bookmarks.length === 0 ? (
                  <p className="mt-3 text-xs text-[#b7c6bd]">
                    No bookmarks saved yet. Tap Bookmark on any Quran verse, Dua, or Academy lesson.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#d4af37]/15">
                    {bookmarks.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#f4f1e8]">{item.title}</p>
                          <p className="mt-0.5 text-xs text-[#b7c6bd]">{item.subtitle}</p>
                          {item.arabic && (
                            <p
                              dir="rtl"
                              lang="ar"
                              className="font-arabic mt-1.5 text-base text-[#e6cb7a]"
                            >
                              {item.arabic}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(item)}
                          aria-label={`Remove bookmark ${item.title}`}
                          className="shrink-0 rounded-md border border-[#d4af37]/25 p-2 text-[#b7c6bd] hover:border-[#d4af37] hover:text-[#f4f1e8]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Offline Storage & Update Control */}
              <div className="rounded-2xl border border-[#d4af37]/20 bg-[#082018] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#f4f1e8]">
                      {t('offlineStorageTitle', lang)}
                    </h2>
                    <p className="mt-1 text-xs text-[#b7c6bd]">
                      Cached Surahs in IndexedDB: {cachedSurahs.length} · Build v
                      {runtimeInfo.webVersion} · Host:{' '}
                      {runtimeInfo.host === 'android-webview'
                        ? 'Android Native WebView'
                        : 'Web Browser / PWA'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={checking}
                    onClick={handleManualUpdateCheck}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#d4af37]/35 bg-[#041510]/70 px-4 py-2 text-xs font-medium text-[#e6cb7a] hover:border-[#d4af37] disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Check for Web Updates</span>
                  </button>
                </div>

                {updateCheckMsg && (
                  <p className="mt-3 text-xs text-[#d5dfd8]">{updateCheckMsg}</p>
                )}

                {cachedSurahs.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#d4af37]/15 pt-4">
                    {cachedSurahs.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleRemoveCachedSurah(num)}
                        title="Remove cached Surah from offline storage"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#d4af37]/25 bg-[#041510]/60 px-2.5 py-1 text-xs text-[#d5dfd8] hover:border-[#d4af37]"
                      >
                        <span>Surah {num}</span>
                        <X className="h-3 w-3 text-[#b7c6bd]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile application navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d4af37]/20 bg-[#041510]/95 backdrop-blur-sm lg:hidden"
      >
        <div className="grid grid-cols-6">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                  active ? 'text-[#e6cb7a]' : 'text-[#8da397] hover:text-[#f4f1e8]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-[56px] truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* iOS Add-to-Home-Screen Instructions Modal */}
      {showIOSInstallModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Noor-e-Hidayat on iOS"
          onClick={() => setShowIOSInstallModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020a07]/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#d4af37]/30 bg-[#061c15] p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-[#f4f1e8]">
                {t('installApp', lang)}
              </h2>
              <button
                type="button"
                onClick={() => setShowIOSInstallModal(false)}
                aria-label="Close instructions"
                className="rounded-md border border-[#d4af37]/25 p-1.5 text-[#b7c6bd] hover:text-[#f4f1e8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-4 list-decimal space-y-2 ps-5 text-sm text-[#d5dfd8]">
              <li>Tap the Share button in Safari&apos;s toolbar.</li>
              <li>Scroll down and choose &ldquo;Add to Home Screen&rdquo;.</li>
              <li>Tap &ldquo;Add&rdquo; to launch Noor-e-Hidayat full-screen with offline access.</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
