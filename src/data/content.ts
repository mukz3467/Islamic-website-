export const OFFICIAL_APK_DOWNLOAD_URL =
  'https://github.com/mukz3467/Noor-e-hidayat-9/releases/download/latest/Noor-e-Hidayat.apk';

export const OFFICIAL_RELEASES_PAGE_URL =
  'https://github.com/mukz3467/Noor-e-hidayat-9/releases/latest';

export const OFFICIAL_DOWNLOAD_URL = OFFICIAL_APK_DOWNLOAD_URL;

const BASE = import.meta.env.BASE_URL;

export const VISUAL_ASSETS = {
  homeHub: `${BASE}assets/screens/square_home.png`,
  quranReader: `${BASE}assets/screens/square_quran.png`,
  prayerTimes: `${BASE}assets/screens/square_prayer.png`,
  tasbeehCounter: `${BASE}assets/screens/square_tasbeeh.png`,
  mosqueFinder: `${BASE}assets/screens/square_mosque.png`,
  moreToolsOne: `${BASE}assets/screens/square_duas.png`,
  businessAcademy: `${BASE}assets/screens/square_business.png`,
  storiesLectures: `${BASE}assets/screens/square_stories.png`,
  moreToolsTwo: `${BASE}assets/screens/square_seerah.png`,
} as const;

export interface AppScreenMeta {
  id: string;
  src: string;
  fullSrc: string;
  title: string;
  subtitle: string;
}

export const APP_SCREENS: AppScreenMeta[] = [
  {
    id: 'home',
    src: VISUAL_ASSETS.homeHub,
    fullSrc: `${BASE}assets/screens/clean_home.png`,
    title: 'Noor-e-Hidayat Home Dashboard',
    subtitle: 'Kaaba & Masjid al-Haram Live, Al-Quran, Tajweed & Lectures',
  },
  {
    id: 'quran',
    src: VISUAL_ASSETS.quranReader,
    fullSrc: `${BASE}assets/screens/clean_quran.png`,
    title: 'Quran with Translation & Tafseer',
    subtitle: 'Surah Al-Fatihah with Arabic script, translation, tafseer & audio recitation',
  },
  {
    id: 'prayer',
    src: VISUAL_ASSETS.prayerTimes,
    fullSrc: `${BASE}assets/screens/clean_prayer.png`,
    title: 'Live GPS Prayer Times',
    subtitle: 'Hijri calendar, next prayer countdown & daily prayer alerts',
  },
  {
    id: 'mosque',
    src: VISUAL_ASSETS.mosqueFinder,
    fullSrc: `${BASE}assets/screens/clean_mosque.png`,
    title: '3D Satellite Mosque Finder',
    subtitle: '2D & 3D satellite map view powered by OpenStreetMap discovery',
  },
  {
    id: 'tasbeeh',
    src: VISUAL_ASSETS.tasbeehCounter,
    fullSrc: `${BASE}assets/screens/clean_tasbeeh.png`,
    title: 'Digital Tasbeeh Counter',
    subtitle: 'Emerald & gold 33-bead interactive zikr counter with custom targets',
  },
  {
    id: 'duas-hadith',
    src: VISUAL_ASSETS.moreToolsOne,
    fullSrc: `${BASE}assets/screens/clean_duas.png`,
    title: 'Hadith, Duas, Qibla & Zakat Tools',
    subtitle: 'Hadith collection, daily duas, Qibla finder, Zakat calculator & podcasts',
  },
  {
    id: 'business',
    src: VISUAL_ASSETS.businessAcademy,
    fullSrc: `${BASE}assets/screens/clean_business.png`,
    title: 'Islamic Business Academy',
    subtitle: '100% offline curriculum covering 14 contracts & 30 halal sectors',
  },
  {
    id: 'stories',
    src: VISUAL_ASSETS.storiesLectures,
    fullSrc: `${BASE}assets/screens/clean_stories.png`,
    title: 'Islamic Stories & Tafseer Lectures',
    subtitle: 'Stories of the Prophets & Quran tafseer series in Urdu, English & Arabic',
  },
  {
    id: 'seerah-hajj',
    src: VISUAL_ASSETS.moreToolsTwo,
    fullSrc: `${BASE}assets/screens/clean_seerah.png`,
    title: 'Hajj, Umrah, Seerah & Ramadan',
    subtitle: 'Hajj & Umrah guide, Seerah of Prophet Muhammad ﷺ, Asma-ul-Husna & more',
  },
];

export interface QuranPreviewItem {
  id: string;
  surahName: string;
  reference: string;
  arabic: string;
  translation: string;
  tafseerNote: string;
}

export const QURAN_PREVIEWS: QuranPreviewItem[] = [
  {
    id: 'an-nur',
    surahName: 'Surah An-Nur',
    reference: '24:35',
    arabic: 'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ',
    translation: 'Allah is the Light of the heavens and the earth.',
    tafseerNote:
      'Classical scholars explain this verse as the guidance that illuminates the heart of the believer, bringing clarity, serenity, and moral direction to every step of life.',
  },
  {
    id: 'ash-sharh',
    surahName: 'Surah Ash-Sharh',
    reference: '94:5–6',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    translation: 'For indeed, with hardship comes ease. Indeed, with hardship comes ease.',
    tafseerNote:
      'In Arabic grammar, the definite noun for hardship repeats as a single trial, whereas ease appears indefinite twice—signifying that one hardship can never overcome two eases.',
  },
  {
    id: 'al-baqarah',
    surahName: 'Surah Al-Baqarah',
    reference: '2:186',
    arabic: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ',
    translation: 'And when My servants ask you concerning Me—indeed, I am near.',
    tafseerNote:
      'Uniquely in the Quran, Allah responds directly without an intermediary word "Say," affirming immediate closeness to every sincere supplication.',
  },
];

export interface CityPrayerProfile {
  id: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  times: {
    Fajr: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
  };
}

export const GLOBAL_CITIES: CityPrayerProfile[] = [
  {
    id: 'london',
    city: 'London',
    country: 'United Kingdom',
    lat: 51.5074,
    lon: -0.1278,
    times: { Fajr: '05:12', Dhuhr: '12:08', Asr: '14:46', Maghrib: '16:54', Isha: '18:38' },
  },
  {
    id: 'istanbul',
    city: 'Istanbul',
    country: 'Türkiye',
    lat: 41.0082,
    lon: 28.9784,
    times: { Fajr: '06:04', Dhuhr: '12:56', Asr: '15:32', Maghrib: '17:58', Isha: '19:22' },
  },
  {
    id: 'cairo',
    city: 'Cairo',
    country: 'Egypt',
    lat: 30.0444,
    lon: 31.2357,
    times: { Fajr: '04:58', Dhuhr: '11:51', Asr: '14:48', Maghrib: '17:09', Isha: '18:31' },
  },
  {
    id: 'kuala-lumpur',
    city: 'Kuala Lumpur',
    country: 'Malaysia',
    lat: 3.139,
    lon: 101.6869,
    times: { Fajr: '05:54', Dhuhr: '13:06', Asr: '16:28', Maghrib: '19:03', Isha: '20:16' },
  },
  {
    id: 'new-york',
    city: 'New York',
    country: 'United States',
    lat: 40.7128,
    lon: -74.006,
    times: { Fajr: '05:36', Dhuhr: '11:52', Asr: '14:21', Maghrib: '16:38', Isha: '18:04' },
  },
];

// Spherical trigonometry calculation of true Qibla bearing & distance to the Kaaba
const KAABA_LAT = 21.422487;
const KAABA_LON = 39.826206;

export function calculateQiblaMetrics(lat: number, lon: number): {
  bearingDeg: number;
  distanceKm: number;
  cardinal: string;
} {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;

  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const dLambda = toRad(KAABA_LON - lon);

  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const bearingDeg = (toDeg(Math.atan2(y, x)) + 360) % 360;

  // Haversine distance in km
  const dPhi = phi2 - phi1;
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  const distanceKm = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const cardinal = directions[Math.round(bearingDeg / 45) % 8];

  return { bearingDeg: Math.round(bearingDeg * 10) / 10, distanceKm, cardinal };
}

export interface DuaItem {
  id: string;
  category: string;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
}

export const DAILY_DUAS: DuaItem[] = [
  {
    id: 'knowledge',
    category: 'Knowledge',
    title: 'Seeking Beneficial Knowledge',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration:
      'Allahumma inni as’aluka ‘ilman nafi‘an, wa rizqan tayyiban, wa ‘amalan mutaqabbalan.',
    translation:
      'O Allah, I ask You for beneficial knowledge, wholesome provision, and deeds that are accepted.',
    source: 'Sunan Ibn Majah 925 · Morning Remembrance',
  },
  {
    id: 'morning',
    category: 'Morning',
    title: 'Entering the Morning in Gratitude',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ',
    transliteration: 'Asbahna wa asbahal-mulku lillah, wal-hamdu lillah.',
    translation:
      'We have reached the morning and at this very time unto Allah belongs all sovereignty, and all praise is for Allah.',
    source: 'Sahih Muslim 2723 · Daily Adhkar',
  },
  {
    id: 'guidance',
    category: 'Guidance',
    title: 'Steadfastness & Light of the Heart',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً',
    transliteration: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanah.',
    translation:
      'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the torment of the Fire.',
    source: 'Surah Al-Baqarah 2:201 · Comprehensive Dua',
  },
  {
    id: 'travel',
    category: 'Travel',
    title: 'Remembrance Upon Setting Out',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ',
    transliteration: 'Subhanalladhi sakhkhara lana hadha wa ma kunna lahu muqrinin.',
    translation:
      'Glory be to Him who has subjected this to us, and we could never have had it by our efforts.',
    source: 'Surah Az-Zukhruf 43:13 · Sunnah of Travel',
  },
];

export interface BusinessTrack {
  id: string;
  index: string;
  title: string;
  arabicTerm: string;
  summary: string;
  principles: string[];
}

export const BUSINESS_TRACKS: BusinessTrack[] = [
  {
    id: 'trade-ethics',
    index: '01',
    title: 'Foundations of Halal Trade',
    arabicTerm: 'آداب التجارة',
    summary:
      'Establish honest valuation, transparent disclosure, and trustworthy stewardship rooted in Prophetic commerce.',
    principles: [
      'Full clarity in product quality and delivery terms',
      'Eliminating Riba (interest) and Gharar (excessive ambiguity)',
      'Honoring agreements and prompt payment to workers',
    ],
  },
  {
    id: 'partnerships',
    index: '02',
    title: 'Mudarabah & Ethical Partnerships',
    arabicTerm: 'المضاربة والمشاركة',
    summary:
      'Structure profit-and-loss sharing ventures where capital and expertise share both reward and responsibility fairly.',
    principles: [
      'Equitable profit ratios agreed upon transparently in advance',
      'Clear governance between investor (Rabb al-Mal) and operator',
      'Risk-sharing frameworks aligned with real economic value',
    ],
  },
  {
    id: 'stewardship',
    index: '03',
    title: 'Zakat & Community Stewardship',
    arabicTerm: 'الزكاة والوقف',
    summary:
      'Calculate business Zakat accurately on trade inventory and receivables while building enduring social benefit.',
    principles: [
      'Annual Nisab assessment for commercial assets',
      'Integrating Sadaqah and Waqf into long-term enterprise vision',
      'Accountable record-keeping and charitable governance',
    ],
  },
];

export interface PilgrimageStage {
  id: string;
  step: string;
  title: string;
  arabic: string;
  description: string;
  checklist: string[];
}

export const PILGRIMAGE_STAGES: PilgrimageStage[] = [
  {
    id: 'ihram',
    step: 'Stage 01',
    title: 'Ihram & Miqat Intention',
    arabic: 'الإحرام والميقات',
    description:
      'Enter the sacred state of Ihram before crossing your designated Miqat boundary, reciting the Talbiyah with humility and clear intention.',
    checklist: ['Miqat boundary reminders by route', 'Step-by-step Ihram etiquette & Talbiyah text'],
  },
  {
    id: 'tawaf',
    step: 'Stage 02',
    title: 'Tawaf Around the Kaaba',
    arabic: 'الطواف بالكعبة',
    description:
      'Complete seven counter-clockwise circuits around the Holy Kaaba starting from the line of the Black Stone (Al-Hajar al-Aswad), followed by two rak‘ahs near Maqam Ibrahim.',
    checklist: ['Lap counter and recommended Prophetic duas', 'Clear spatial orientation within Masjid al-Haram'],
  },
  {
    id: 'sai',
    step: 'Stage 03',
    title: 'Sa‘i Between Safa & Marwah',
    arabic: 'السعي بين الصفا والمروة',
    description:
      'Walk seven intervals between the hills of Safa and Marwah, honoring the devotion and trust of Hajar (peace be upon her).',
    checklist: ['Clear start-and-finish markers for all seven laps', 'Authentic supplications at Safa and Marwah'],
  },
  {
    id: 'arafah',
    step: 'Stage 04',
    title: 'Mina, Arafah & Muzdalifah',
    arabic: 'منى وعرفة ومزدلفة',
    description:
      'Follow the complete Hajj itinerary across the sacred sites—from the Day of Tarwiyah in Mina to standing in earnest dua on the plain of Arafah.',
    checklist: ['Day-by-day 8th–13th Dhul-Hijjah schedule', 'Essential rulings, packing notes, and safety guidance'],
  },
];
