import { useEffect, useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import type { AppLanguage, LocalizedText } from '../../i18n/translations';
import { pickLocalized, t } from '../../i18n/translations';
import type { BookmarkRecord } from '../../lib/offlineDb';
import { safeOpenExternalHttpsUrl } from '../../bridge/nativeBridge';

type AcademyTab = 'business' | 'huqooq' | 'hajj' | 'lectures';

interface GenericLesson {
  id: string;
  title?: Partial<LocalizedText> | string;
  moduleTitle?: Partial<LocalizedText> | string;
  summary?: Partial<LocalizedText> | string;
  introduction?: Partial<LocalizedText> | string;
  explanation?: Partial<LocalizedText> | string;
  detailedExplanation?: Partial<LocalizedText> | string;
  explanationEn?: string;
  explanationUr?: string;
  explanationAr?: string;
  explanationHi?: string;
}

interface VerifiedChannel {
  channelId: string;
  channelName: string;
  channelUrl: string;
  nameEn?: string;
  nameUr?: string;
  nameAr?: string;
  nameHi?: string;
  specialtyEn?: string;
  specialtyUr?: string;
  specialtyAr?: string;
  specialtyHi?: string;
  primaryLanguage?: string;
}

interface AcademiesHajjViewProps {
  lang: AppLanguage;
  initialTab?: AcademyTab;
  bookmarks: BookmarkRecord[];
  onToggleBookmark: (record: BookmarkRecord) => Promise<void>;
}

export default function AcademiesHajjView({
  lang,
  initialTab = 'business',
  bookmarks,
  onToggleBookmark,
}: AcademiesHajjViewProps) {
  const [tab, setTab] = useState<AcademyTab>(initialTab);
  const [lessons, setLessons] = useState<GenericLesson[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [channels, setChannels] = useState<VerifiedChannel[]>([]);
  const [channelQuery, setChannelQuery] = useState('');
  const [channelLangFilter, setChannelLangFilter] = useState<'all' | 'ur_hi' | 'en' | 'ar'>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const base = import.meta.env.BASE_URL;
  const bookmarkedIds = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedLessonId(null);

    const load = async () => {
      try {
        if (tab === 'business') {
          const [l1, l2] = await Promise.all([
            fetch(`${base}data/business/business_lessons_l1.json`).then((r) => r.json()),
            fetch(`${base}data/business/business_lessons_l2.json`).then((r) => r.json()),
          ]);
          const combined = [...(l1.lessons ?? []), ...(l2.lessons ?? [])] as GenericLesson[];
          if (!cancelled) {
            setLessons(combined);
            setSelectedLessonId(combined[0]?.id ?? null);
          }
        } else if (tab === 'huqooq') {
          const [d1, d4] = await Promise.all([
            fetch(`${base}data/huqooq/huqooq_dept1_rights_1_15.json`).then((r) => r.json()),
            fetch(`${base}data/huqooq/huqooq_dept4_akhlaq.json`).then((r) => r.json()),
          ]);
          const combined = [...(d1.lessons ?? []), ...(d4.lessons ?? [])] as GenericLesson[];
          if (!cancelled) {
            setLessons(combined);
            setSelectedLessonId(combined[0]?.id ?? null);
          }
        } else if (tab === 'hajj') {
          const [s1, s2, s3, s4] = await Promise.all([
            fetch(`${base}data/hajj/hajj_stage1_foundations.json`).then((r) => r.json()),
            fetch(`${base}data/hajj/hajj_stage2_ihram.json`).then((r) => r.json()),
            fetch(`${base}data/hajj/hajj_stage3_umrah.json`).then((r) => r.json()),
            fetch(`${base}data/hajj/hajj_stage4_hajj.json`).then((r) => r.json()),
          ]);
          const combined = [
            ...(s1.lessons ?? []),
            ...(s2.lessons ?? []),
            ...(s3.lessons ?? []),
            ...(s4.lessons ?? []),
          ] as GenericLesson[];
          if (!cancelled) {
            setLessons(combined);
            setSelectedLessonId(combined[0]?.id ?? null);
          }
        } else {
          const cat = (await fetch(`${base}data/lectures/channel_catalog_v1.json`).then((r) =>
            r.json(),
          )) as { channels?: VerifiedChannel[] };
          if (!cancelled) {
            setChannels(cat.channels ?? []);
          }
        }
      } catch {
        if (!cancelled) setError('Unable to load verified curriculum data right now.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [base, tab]);

  const activeLesson = lessons.find((l) => l.id === selectedLessonId) ?? lessons[0] ?? null;

  const getExplanationText = (lesson: GenericLesson): string => {
    if (lang === 'ur' && lesson.explanationUr) return lesson.explanationUr;
    if (lang === 'ar' && lesson.explanationAr) return lesson.explanationAr;
    if (lang === 'hi' && lesson.explanationHi) return lesson.explanationHi;
    if (lesson.explanationEn && lang === 'en') return lesson.explanationEn;

    return (
      pickLocalized(lesson.detailedExplanation, lang) ||
      pickLocalized(lesson.explanation, lang) ||
      lesson.explanationEn ||
      pickLocalized(lesson.introduction, lang) ||
      ''
    );
  };

  const filteredChannels = useMemo(() => {
    const q = channelQuery.trim().toLowerCase();
    return channels
      .filter((c) => {
        if (channelLangFilter !== 'all' && c.primaryLanguage !== channelLangFilter) return false;
        if (!q) return true;
        return (
          (c.nameEn ?? c.channelName).toLowerCase().includes(q) ||
          (c.specialtyEn ?? '').toLowerCase().includes(q) ||
          (c.nameUr ?? '').includes(q) ||
          (c.nameAr ?? '').includes(q)
        );
      })
      .slice(0, 36);
  }, [channels, channelLangFilter, channelQuery]);

  const isRtl = lang === 'ur' || lang === 'ar';

  return (
    <div className="space-y-6">
      {/* Academy Selector Tabs */}
      <div
        role="tablist"
        aria-label="Islamic Academies"
        className="flex flex-wrap gap-2 border-b border-[#d4af37]/15 pb-4"
      >
        {(
          [
            ['business', t('businessAcademy', lang)],
            ['huqooq', t('huqooqAcademy', lang)],
            ['hajj', t('hajjUmrahGuide', lang)],
            ['lectures', t('lecturesCatalog', lang)],
          ] as [AcademyTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-md px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === id
                ? 'bg-[#d4af37] text-[#041510]'
                : 'border border-[#d4af37]/25 bg-[#082018] text-[#b7c6bd] hover:text-[#f4f1e8]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="rounded-xl border border-[#d4af37]/15 bg-[#082018] p-8 text-center text-sm text-[#b7c6bd]">
          Loading verified academy modules...
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#d4af37]/30 bg-[#082018] p-6 text-sm text-[#e6cb7a]">
          {error}
        </div>
      )}

      {/* Lectures & Podcasts Verified Channel Catalog */}
      {!loading && tab === 'lectures' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All'],
                  ['ur_hi', 'Urdu / Hindi'],
                  ['en', 'English'],
                  ['ar', 'العربية'],
                ] as const
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setChannelLangFilter(code)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    channelLangFilter === code
                      ? 'bg-[#d4af37] text-[#041510]'
                      : 'border border-[#d4af37]/20 bg-[#082018] text-[#b7c6bd]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#b7c6bd]" />
              <input
                type="search"
                value={channelQuery}
                onChange={(e) => setChannelQuery(e.target.value)}
                placeholder="Search scholars & Tafseer channels..."
                className="w-full rounded-md border border-[#d4af37]/25 bg-[#082018] py-2 pr-3 pl-9 text-xs text-[#f4f1e8] placeholder:text-[#8da397] focus:border-[#d4af37] focus:outline-none"
              />
            </div>
          </div>

          <p className="text-xs text-[#b7c6bd] tabular-nums">
            Showing {filteredChannels.length} of {channels.length} verified scholarly channels
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredChannels.map((ch) => {
              const title =
                (lang === 'ur'
                  ? ch.nameUr
                  : lang === 'ar'
                    ? ch.nameAr
                    : lang === 'hi'
                      ? ch.nameHi
                      : ch.nameEn) || ch.channelName;
              const spec =
                (lang === 'ur'
                  ? ch.specialtyUr
                  : lang === 'ar'
                    ? ch.specialtyAr
                    : lang === 'hi'
                      ? ch.specialtyHi
                      : ch.specialtyEn) || '';

              return (
                <div
                  key={ch.channelId}
                  className="flex flex-col justify-between rounded-xl border border-[#d4af37]/15 bg-[#082018] p-4"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[#f4f1e8]">{title}</h3>
                    {spec && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#b7c6bd]">{spec}</p>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#d4af37]/10 pt-3">
                    <span className="text-[11px] text-[#e6cb7a]">Verified Channel</span>
                    <button
                      type="button"
                      onClick={() => safeOpenExternalHttpsUrl(ch.channelUrl)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f4f1e8] hover:text-[#e6cb7a]"
                    >
                      <span>Open</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Structured 4-Language Lessons Reader (Business, Huqooq, Hajj) */}
      {!loading && tab !== 'lectures' && lessons.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="max-h-[560px] space-y-2 overflow-y-auto pr-1 lg:col-span-4">
            {lessons.map((lesson, idx) => {
              const active = lesson.id === activeLesson?.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#d4af37] bg-[#0d2f23] text-[#f4f1e8]'
                      : 'border-[#d4af37]/15 bg-[#082018] text-[#b7c6bd] hover:border-[#d4af37]/40 hover:text-[#f4f1e8]'
                  }`}
                >
                  <p className="text-[11px] text-[#e6cb7a] tabular-nums">
                    Lesson {idx + 1}
                  </p>
                  <p
                    dir={isRtl ? 'rtl' : 'ltr'}
                    className={`mt-1 text-sm font-medium leading-snug ${isRtl ? 'text-right' : ''}`}
                  >
                    {pickLocalized(lesson.title, lang)}
                  </p>
                </button>
              );
            })}
          </div>

          {activeLesson && (
            <article
              dir={isRtl ? 'rtl' : 'ltr'}
              className="rounded-xl border border-[#d4af37]/20 bg-[#082018] p-6 sm:p-7 lg:col-span-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d4af37]/15 pb-4">
                <div>
                  {activeLesson.moduleTitle && (
                    <p className="text-xs font-medium text-[#e6cb7a]">
                      {pickLocalized(activeLesson.moduleTitle, lang)}
                    </p>
                  )}
                  <h3 className="font-display mt-1 text-2xl font-semibold text-[#f4f1e8] sm:text-3xl">
                    {pickLocalized(activeLesson.title, lang)}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onToggleBookmark({
                      id: `lesson-${tab}-${activeLesson.id}`,
                      type: 'lesson',
                      title: pickLocalized(activeLesson.title, lang),
                      subtitle: tab.toUpperCase(),
                      route: '#/app/academies',
                      savedAt: Date.now(),
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs ${
                    bookmarkedIds.has(`lesson-${tab}-${activeLesson.id}`)
                      ? 'bg-[#d4af37] text-[#041510] font-semibold'
                      : 'border border-[#d4af37]/25 text-[#b7c6bd] hover:text-[#f4f1e8]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>
                    {bookmarkedIds.has(`lesson-${tab}-${activeLesson.id}`)
                      ? t('bookmarked', lang)
                      : t('bookmark', lang)}
                  </span>
                </button>
              </div>

              {(activeLesson.summary || activeLesson.introduction) && (
                <p className="mt-5 text-sm font-medium leading-relaxed text-[#e6cb7a]/95 sm:text-base">
                  {pickLocalized(activeLesson.summary || activeLesson.introduction, lang)}
                </p>
              )}

              <div className="mt-5 whitespace-pre-line text-sm leading-[1.9] text-[#d0dcd4] sm:text-base">
                {getExplanationText(activeLesson)}
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
