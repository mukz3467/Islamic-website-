import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  CloudDownload,
  Pause,
  Play,
  Search,
  Volume2,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/translations';
import { t } from '../../i18n/translations';
import {
  type BookmarkRecord,
  getCachedSurah,
  listCachedSurahNumbers,
  saveCachedSurah,
} from '../../lib/offlineDb';
import {
  mirrorOfflineToNative,
  playAudioStream,
  stopAudioStream,
} from '../../bridge/nativeBridge';

interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  hasAudio: boolean;
}

interface RawAyah {
  number: number;
  numberInSurah: number;
  text: string;
  juz?: number;
}

interface RawSurahEdition {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: RawAyah[];
  edition?: { identifier?: string; language?: string };
}

interface QuranViewProps {
  lang: AppLanguage;
  bookmarks: BookmarkRecord[];
  onToggleBookmark: (record: BookmarkRecord) => Promise<void>;
  isOnline: boolean;
}

export default function QuranView({
  lang,
  bookmarks,
  onToggleBookmark,
  isOnline,
}: QuranViewProps) {
  const [surahIndex, setSurahIndex] = useState<SurahMeta[]>([]);
  const [search, setSearch] = useState('');
  const [cachedNumbers, setCachedNumbers] = useState<number[]>([]);
  const [activeSurahNumber, setActiveSurahNumber] = useState<number | null>(null);
  const [activeEditions, setActiveEditions] = useState<RawSurahEdition[] | null>(null);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [savingOffline, setSavingOffline] = useState(false);
  const [playingSurah, setPlayingSurah] = useState<number | null>(null);

  const base = import.meta.env.BASE_URL;

  useEffect(() => {
    let cancelled = false;
    fetch(`${base}data/quran/index.json`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load index'))))
      .then((data: SurahMeta[]) => {
        if (!cancelled) setSurahIndex(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Could not load Surah index while offline.');
      });

    listCachedSurahNumbers().then((nums) => {
      if (!cancelled) setCachedNumbers(nums);
    });

    return () => {
      cancelled = true;
      stopAudioStream();
    };
  }, [base]);

  const openSurah = async (surahNumber: number) => {
    setActiveSurahNumber(surahNumber);
    setLoadingSurah(true);
    setLoadError(null);
    stopAudioStream();
    setPlayingSurah(null);

    try {
      const cached = await getCachedSurah(surahNumber);
      if (cached && Array.isArray(cached.data)) {
        setActiveEditions(cached.data as RawSurahEdition[]);
        setLoadingSurah(false);
        return;
      }

      const res = await fetch(`${base}data/quran/surah_${surahNumber}.json`);
      if (!res.ok) throw new Error('Surah not available');
      const json = (await res.json()) as { data: RawSurahEdition[] };
      setActiveEditions(json.data);
    } catch {
      setActiveEditions(null);
      setLoadError(
        isOnline
          ? 'Unable to load this Surah right now.'
          : 'You are offline and this Surah has not been saved for offline reading yet.',
      );
    } finally {
      setLoadingSurah(false);
    }
  };

  const handleSaveOffline = async () => {
    if (!activeSurahNumber || !activeEditions) return;
    setSavingOffline(true);
    const saved = await saveCachedSurah(activeSurahNumber, activeEditions);
    if (saved) {
      mirrorOfflineToNative(`surah_${activeSurahNumber}`, activeEditions);
      setCachedNumbers((prev) =>
        prev.includes(activeSurahNumber)
          ? prev
          : [...prev, activeSurahNumber].sort((a, b) => a - b),
      );
    }
    setSavingOffline(false);
  };

  const handleToggleRecitation = (surahNumber: number, title: string) => {
    if (playingSurah === surahNumber) {
      stopAudioStream();
      setPlayingSurah(null);
      return;
    }
    const ok = playAudioStream(
      `${base}data/audio/surah_${surahNumber}_mishary.mp3`,
      `${title} — Mishary Alafasy`,
      () => setPlayingSurah(null),
    );
    if (ok) setPlayingSurah(surahNumber);
  };

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return surahIndex;
    return surahIndex.filter(
      (s) =>
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(q),
    );
  }, [search, surahIndex]);

  const bookmarkedIds = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);

  // Surah Reader Screen
  if (activeSurahNumber !== null) {
    const meta = surahIndex.find((s) => s.number === activeSurahNumber);
    const isCached = cachedNumbers.includes(activeSurahNumber);
    const arabicEd = activeEditions?.[0];
    const translationEd =
      lang === 'ur'
        ? activeEditions?.[1]
        : lang === 'hi'
          ? activeEditions?.[3]
          : lang === 'en'
            ? activeEditions?.[2]
            : null;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d4af37]/15 pb-4">
          <button
            type="button"
            onClick={() => {
              stopAudioStream();
              setPlayingSurah(null);
              setActiveSurahNumber(null);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#d4af37]/30 bg-[#082018] px-3.5 py-2 text-xs font-medium text-[#f4f1e8] hover:border-[#d4af37]"
          >
            <ArrowLeft className="h-4 w-4 text-[#e6cb7a]" />
            <span>All 114 Surahs</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {meta?.hasAudio && (
              <button
                type="button"
                onClick={() => handleToggleRecitation(activeSurahNumber, meta.englishName)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#d4af37] px-4 py-2 text-xs font-semibold text-[#041510] hover:bg-[#e6cb7a]"
              >
                {playingSurah === activeSurahNumber ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                <span>
                  {playingSurah === activeSurahNumber
                    ? t('pauseRecitation', lang)
                    : t('playRecitation', lang)}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={savingOffline || !activeEditions}
              onClick={handleSaveOffline}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors ${
                isCached
                  ? 'border border-[#d4af37]/40 bg-[#0d2f23] text-[#e6cb7a]'
                  : 'border border-[#d4af37]/25 bg-[#082018] text-[#f4f1e8] hover:border-[#d4af37]'
              }`}
            >
              {isCached ? <Check className="h-3.5 w-3.5" /> : <CloudDownload className="h-3.5 w-3.5" />}
              <span>{isCached ? t('savedOffline', lang) : t('saveOffline', lang)}</span>
            </button>
          </div>
        </div>

        {/* Surah Header Banner */}
        <div className="rounded-xl border border-[#d4af37]/25 bg-gradient-to-b from-[#0b2a1f] to-[#061c15] p-6 text-center">
          <p className="text-xs text-[#e6cb7a] tabular-nums">
            Surah {activeSurahNumber} · {meta?.revelationType ?? arabicEd?.revelationType} ·{' '}
            {meta?.numberOfAyahs ?? arabicEd?.numberOfAyahs} Ayahs
          </p>
          <h2 dir="rtl" lang="ar" className="font-arabic mt-2 text-3xl text-[#f4f1e8] sm:text-4xl">
            {meta?.name ?? arabicEd?.name}
          </h2>
          <p className="mt-1 text-sm text-[#b7c6bd]">
            {meta?.englishName ?? arabicEd?.englishName} —{' '}
            {meta?.englishNameTranslation ?? arabicEd?.englishNameTranslation}
          </p>
        </div>

        {loadingSurah && (
          <div className="rounded-xl border border-[#d4af37]/15 bg-[#082018] p-8 text-center text-sm text-[#b7c6bd]">
            Loading verified Surah text...
          </div>
        )}

        {loadError && (
          <div className="rounded-xl border border-[#d4af37]/30 bg-[#082018] p-6 text-center text-sm text-[#e6cb7a]">
            {loadError}
          </div>
        )}

        {!loadingSurah && arabicEd && (
          <div className="space-y-4">
            {arabicEd.ayahs.map((ayah, idx) => {
              const trans = translationEd?.ayahs[idx]?.text;
              const bookmarkId = `quran-${activeSurahNumber}-${ayah.numberInSurah}`;
              const saved = bookmarkedIds.has(bookmarkId);

              return (
                <div
                  key={ayah.number}
                  className="rounded-xl border border-[#d4af37]/15 bg-[#082018] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#d4af37]/10 pb-3 text-xs text-[#b7c6bd]">
                    <span className="font-medium text-[#e6cb7a] tabular-nums">
                      {activeSurahNumber}:{ayah.numberInSurah}
                      {ayah.juz ? ` · Juz ${ayah.juz}` : ''}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        onToggleBookmark({
                          id: bookmarkId,
                          type: 'quran',
                          title: `${arabicEd.englishName} ${activeSurahNumber}:${ayah.numberInSurah}`,
                          subtitle: trans || arabicEd.englishNameTranslation,
                          arabic: ayah.text,
                          route: '#/app/quran',
                          savedAt: Date.now(),
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs transition-colors ${
                        saved
                          ? 'bg-[#d4af37] text-[#041510] font-semibold'
                          : 'border border-[#d4af37]/20 text-[#b7c6bd] hover:text-[#f4f1e8]'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>{saved ? t('bookmarked', lang) : t('bookmark', lang)}</span>
                    </button>
                  </div>

                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic mt-4 text-right text-2xl leading-[2.15] text-[#f4f1e8] sm:text-[1.85rem]"
                  >
                    {ayah.text}
                  </p>

                  {trans && (
                    <p
                      dir={lang === 'ur' ? 'rtl' : 'ltr'}
                      className={`mt-4 border-t border-[#d4af37]/10 pt-3.5 text-sm leading-relaxed text-[#d0dcd4] sm:text-base ${
                        lang === 'ur' ? 'text-right leading-[2.1]' : 'text-left'
                      }`}
                    >
                      {trans}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // 114-Surah Directory View
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#e6cb7a] tabular-nums">
            114 Verified Surahs · {cachedNumbers.length} Saved Offline
          </p>
          <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4f1e8]">
            Al-Quran Al-Kareem
          </h2>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#b7c6bd]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchSurah', lang)}
            className="w-full rounded-md border border-[#d4af37]/25 bg-[#082018] py-2.5 pr-4 pl-10 text-sm text-[#f4f1e8] placeholder:text-[#8da397] focus:border-[#d4af37] focus:outline-none"
          />
        </div>
      </div>

      {loadError && (
        <div className="rounded-xl border border-[#d4af37]/25 bg-[#082018] p-5 text-sm text-[#e6cb7a]">
          {loadError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSurahs.map((surah) => {
          const isCached = cachedNumbers.includes(surah.number);
          return (
            <button
              key={surah.number}
              type="button"
              onClick={() => openSurah(surah.number)}
              className="group flex items-center justify-between gap-4 rounded-xl border border-[#d4af37]/15 bg-[#082018] px-4 py-3.5 text-left transition-colors hover:border-[#d4af37]/50 hover:bg-[#0b2a1f]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/30 bg-[#041510] text-xs font-semibold text-[#e6cb7a] tabular-nums">
                  {surah.number}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#f4f1e8]">
                    {surah.englishName}
                  </p>
                  <p className="truncate text-xs text-[#b7c6bd]">
                    {surah.englishNameTranslation} · {surah.numberOfAyahs} Ayahs
                    {isCached ? ' · Offline' : ''}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#e6cb7a]">
                  {surah.name}
                </span>
                {surah.hasAudio && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#b7c6bd]">
                    <Volume2 className="h-3 w-3 text-[#d4af37]" />
                    Audio
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
