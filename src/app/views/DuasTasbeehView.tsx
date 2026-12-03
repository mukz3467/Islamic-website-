import { Bookmark, RotateCcw } from 'lucide-react';
import type { AppLanguage } from '../../i18n/translations';
import { t } from '../../i18n/translations';
import { DAILY_DUAS } from '../../data/content';
import type { AppPreferences, BookmarkRecord } from '../../lib/offlineDb';
import { triggerHaptic } from '../../bridge/nativeBridge';

const ZIKR_PRESETS = [
  {
    arabic: 'سُبْحَانَ اللَّهِ',
    latin: 'SubhanAllah',
    meaning: 'Glory be to Allah, free from all imperfections',
  },
  {
    arabic: 'الْحَمْدُ لِلَّهِ',
    latin: 'Alhamdulillah',
    meaning: 'All praise and gratitude belong to Allah',
  },
  {
    arabic: 'اللَّهُ أَكْبَرُ',
    latin: 'Allahu Akbar',
    meaning: 'Allah is the Greatest',
  },
  {
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    latin: 'Astaghfirullah al-Azim',
    meaning: 'I seek forgiveness from Allah the Almighty',
  },
  {
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    latin: 'La ilaha illallah',
    meaning: 'There is no deity worthy of worship except Allah',
  },
];

const TARGET_PRESETS = [33, 34, 99, 100, 500];

interface DuasTasbeehViewProps {
  lang: AppLanguage;
  prefs: AppPreferences;
  onUpdatePrefs: (patch: Partial<AppPreferences>) => void;
  bookmarks: BookmarkRecord[];
  onToggleBookmark: (record: BookmarkRecord) => Promise<void>;
}

export default function DuasTasbeehView({
  lang,
  prefs,
  onUpdatePrefs,
  bookmarks,
  onToggleBookmark,
}: DuasTasbeehViewProps) {
  const zikr = ZIKR_PRESETS[prefs.tasbeehZikrIndex % ZIKR_PRESETS.length];
  const progress = Math.min(1, prefs.tasbeehCount / Math.max(1, prefs.tasbeehTarget));
  const bookmarkedIds = new Set(bookmarks.map((b) => b.id));

  const handleCountTap = () => {
    const next = prefs.tasbeehCount + 1;
    if (next >= prefs.tasbeehTarget) {
      triggerHaptic(60);
      onUpdatePrefs({
        tasbeehCount: 0,
        tasbeehRounds: prefs.tasbeehRounds + 1,
        tasbeehTodayTotal: prefs.tasbeehTodayTotal + 1,
      });
    } else {
      triggerHaptic(18);
      onUpdatePrefs({
        tasbeehCount: next,
        tasbeehTodayTotal: prefs.tasbeehTodayTotal + 1,
      });
    }
  };

  const handleReset = () => {
    onUpdatePrefs({ tasbeehCount: 0, tasbeehRounds: 1 });
  };

  const beadCount = 33;
  const activeBeads = Math.round(progress * beadCount);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Interactive 33-Bead Digital Tasbeeh */}
      <section className="flex flex-col items-center rounded-xl border border-[#d4af37]/20 bg-[#082018] p-6 lg:col-span-5">
        <div className="w-full text-center">
          <p className="text-xs font-medium text-[#e6cb7a]">Digital Tasbeeh</p>
          <p dir="rtl" lang="ar" className="font-arabic mt-3 text-3xl text-[#f4f1e8]">
            {zikr.arabic}
          </p>
          <p className="mt-1 text-base font-semibold text-[#f4f1e8]">{zikr.latin}</p>
          <p className="mt-1 text-xs text-[#b7c6bd]">{zikr.meaning}</p>

          <button
            type="button"
            onClick={() =>
              onUpdatePrefs({
                tasbeehZikrIndex: (prefs.tasbeehZikrIndex + 1) % ZIKR_PRESETS.length,
                tasbeehCount: 0,
              })
            }
            className="mt-3 rounded-md border border-[#d4af37]/30 px-3.5 py-1.5 text-xs font-medium text-[#e6cb7a] hover:border-[#d4af37]"
          >
            Switch Zikr
          </button>
        </div>

        {/* Metrics strip */}
        <div className="mt-5 flex w-full items-center justify-around border-y border-[#d4af37]/15 py-3 text-xs text-[#b7c6bd] tabular-nums">
          <span>Target: {prefs.tasbeehTarget}</span>
          <span>Round: {prefs.tasbeehRounds}</span>
          <span>Total: {prefs.tasbeehTodayTotal}</span>
        </div>

        {/* Circular 33-Bead Interactive Ring */}
        <button
          type="button"
          onClick={handleCountTap}
          aria-label={t('tapToCount', lang)}
          className="group relative my-6 flex h-60 w-60 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#d4af37]"
        >
          <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full">
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="#051912"
              stroke="#d4af37"
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            {Array.from({ length: beadCount }).map((_, i) => {
              const angle = (i / beadCount) * Math.PI * 2 - Math.PI / 2;
              const bx = 120 + Math.cos(angle) * 98;
              const by = 120 + Math.sin(angle) * 98;
              const lit = i < activeBeads;
              return (
                <circle
                  key={i}
                  cx={bx}
                  cy={by}
                  r={lit ? 5.2 : 4.2}
                  fill={lit ? '#e6cb7a' : '#0f3c2b'}
                  stroke="#d4af37"
                  strokeOpacity={lit ? 0.9 : 0.35}
                  strokeWidth="1"
                />
              );
            })}
          </svg>

          <div className="relative z-10 flex flex-col items-center">
            <span className="font-display text-6xl font-semibold text-[#f4f1e8] tabular-nums transition-transform duration-100 group-active:scale-95">
              {prefs.tasbeehCount}
            </span>
            <span className="mt-1 text-xs text-[#e6cb7a] tabular-nums">
              / {prefs.tasbeehTarget}
            </span>
            <span className="mt-2 text-[11px] font-medium text-[#b7c6bd]">
              {t('tapToCount', lang)}
            </span>
          </div>
        </button>

        {/* Target Presets & Reset */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {TARGET_PRESETS.map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => onUpdatePrefs({ tasbeehTarget: target, tasbeehCount: 0 })}
                className={`rounded px-2.5 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                  prefs.tasbeehTarget === target
                    ? 'bg-[#d4af37] text-[#041510]'
                    : 'border border-[#d4af37]/25 text-[#b7c6bd] hover:text-[#f4f1e8]'
                }`}
              >
                {target}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#d4af37]/25 px-3 py-1.5 text-xs text-[#b7c6bd] hover:text-[#f4f1e8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('resetCounter', lang)}</span>
          </button>
        </div>
      </section>

      {/* Verified Daily Duas & Supplications */}
      <section className="space-y-4 lg:col-span-7">
        <div>
          <p className="text-xs font-medium text-[#e6cb7a]">Verified Prophetic Supplications</p>
          <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4f1e8]">
            Daily Duas &amp; Remembrance
          </h2>
        </div>

        <div className="space-y-4">
          {DAILY_DUAS.map((dua) => {
            const bid = `dua-${dua.id}`;
            const saved = bookmarkedIds.has(bid);
            return (
              <article
                key={dua.id}
                className="rounded-xl border border-[#d4af37]/15 bg-[#082018] p-5"
              >
                <div className="flex items-center justify-between gap-3 border-b border-[#d4af37]/10 pb-3">
                  <div>
                    <p className="text-xs font-medium text-[#e6cb7a]">{dua.category}</p>
                    <h3 className="font-display text-xl font-semibold text-[#f4f1e8]">
                      {dua.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onToggleBookmark({
                        id: bid,
                        type: 'dua',
                        title: dua.title,
                        subtitle: dua.source,
                        arabic: dua.arabic,
                        route: '#/app/duas',
                        savedAt: Date.now(),
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs transition-colors ${
                      saved
                        ? 'bg-[#d4af37] text-[#041510] font-semibold'
                        : 'border border-[#d4af37]/20 text-[#b7c6bd] hover:text-[#f4f1e8]'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>{saved ? t('bookmarked', lang) : t('bookmark', lang)}</span>
                  </button>
                </div>

                <p dir="rtl" lang="ar" className="font-arabic mt-4 text-right text-2xl leading-[2] text-[#f4f1e8]">
                  {dua.arabic}
                </p>
                <p className="mt-2 text-xs italic text-[#e6cb7a]/85">{dua.transliteration}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#d0dcd4]">“{dua.translation}”</p>
                <p className="mt-3 text-xs text-[#8da397]">{dua.source}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
