export type AppLanguage = 'en' | 'ur' | 'ar' | 'hi';

export interface LocalizedText {
  en: string;
  ur: string;
  ar: string;
  hi: string;
}

export const LANGUAGE_META: Record<
  AppLanguage,
  { code: AppLanguage; nativeLabel: string; dir: 'ltr' | 'rtl' }
> = {
  en: { code: 'en', nativeLabel: 'English', dir: 'ltr' },
  ur: { code: 'ur', nativeLabel: 'اردو', dir: 'rtl' },
  ar: { code: 'ar', nativeLabel: 'العربية', dir: 'rtl' },
  hi: { code: 'hi', nativeLabel: 'हिन्दी', dir: 'ltr' },
};

export function pickLocalized(
  value: Partial<LocalizedText> | string | undefined | null,
  lang: AppLanguage,
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[lang] || value.en || value.ur || value.ar || value.hi || '';
}

export const UI_STRINGS: Record<string, LocalizedText> = {
  appName: {
    en: 'Noor-e-Hidayat',
    ur: 'نورِ ہدایت',
    ar: 'نور الهداية',
    hi: 'नूर-ए-हिदायत',
  },
  appSubtitle: {
    en: 'Your Trusted Islamic Companion',
    ur: 'آپ کا مستند اور بااعتماد اسلامی رفیق',
    ar: 'رفيقك الإسلامي الموثوق',
    hi: 'आपका विश्वसनीय इस्लामी साथी',
  },
  navHome: { en: 'Home', ur: 'ہوم', ar: 'الرئيسية', hi: 'होम' },
  navQuran: { en: 'Quran', ur: 'قرآن', ar: 'القرآن', hi: 'क़ुरआन' },
  navPrayer: { en: 'Prayer & Qibla', ur: 'نماز و قبلہ', ar: 'الصلاة والقبلة', hi: 'नमाज़ व क़िबला' },
  navMosques: { en: 'Mosques', ur: 'مساجد', ar: 'المساجد', hi: 'मस्जिदें' },
  navDuas: { en: 'Duas & Tasbeeh', ur: 'دعائیں و تسبیح', ar: 'الأدعية والتسبيح', hi: 'दुआ व तस्बीह' },
  navAcademies: { en: 'Academies', ur: 'اکیڈمیز', ar: 'الأكاديميات', hi: 'अकादमियां' },
  navHajj: { en: 'Hajj & Seerah', ur: 'حج و سیرت', ar: 'الحج والسيرة', hi: 'हज व सीरत' },
  navSettings: { en: 'Settings', ur: 'سیٹنگز', ar: 'الإعدادات', hi: 'सेटिंग्स' },
  openWebApp: {
    en: 'Open Web App',
    ur: 'ویب ایپ کھولیں',
    ar: 'افتح التطبيق',
    hi: 'वेब ऐप खोलें',
  },
  landingPage: {
    en: 'Download Page',
    ur: 'ڈاؤن لوڈ صفحہ',
    ar: 'صفحة التحميل',
    hi: 'डाउनलोड पेज',
  },
  offlineBanner: {
    en: 'Offline Mode — Saved Quran, Duas, and cached screens remain accessible.',
    ur: 'آف لائن موڈ — محفوظ قرآن، دعائیں اور کیش کردہ اسکرینز دستیاب ہیں۔',
    ar: 'وضع عدم الاتصال — القرآن المحفوظ والأدعية والشاشات المخزنة متاحة.',
    hi: 'ऑफ़लाइन मोड — सहेजा गया क़ुरआन, दुआएं और कैश्ड स्क्रीन उपलब्ध हैं।',
  },
  updateReady: {
    en: 'A newer web version of Noor-e-Hidayat is ready.',
    ur: 'نورِ ہدایت کا نیا ویب ورژن دستیاب ہے۔',
    ar: 'يتوفر إصدار ويب أحدث من نور الهداية.',
    hi: 'नूर-ए-हिदायत का नया वेब संस्करण उपलब्ध है।',
  },
  updateNow: {
    en: 'Update Now',
    ur: 'ابھی اپڈیٹ کریں',
    ar: 'تحديث الآن',
    hi: 'अभी अपडेट करें',
  },
  searchSurah: {
    en: 'Search Surah by name or number...',
    ur: 'سورۃ کا نام یا نمبر تلاش کریں...',
    ar: 'ابحث عن السورة بالاسم أو الرقم...',
    hi: 'सूरह का नाम या नंबर खोजें...',
  },
  saveOffline: {
    en: 'Save Offline',
    ur: 'آف لائن محفوظ کریں',
    ar: 'حفظ بدون إنترنت',
    hi: 'ऑफ़लाइन सहेजें',
  },
  savedOffline: {
    en: 'Saved Offline',
    ur: 'آف لائن محفوظ ہے',
    ar: 'محفوظ بدون إنترنت',
    hi: 'ऑफ़लाइन सहेजा गया',
  },
  playRecitation: {
    en: 'Play Recitation',
    ur: 'تلاوت سنیں',
    ar: 'استمع للتلاوة',
    hi: 'तिलावत सुनें',
  },
  pauseRecitation: {
    en: 'Pause Audio',
    ur: 'آڈیو روکیں',
    ar: 'إيقاف مؤقت',
    hi: 'ऑडियो रोकें',
  },
  bookmark: { en: 'Bookmark', ur: 'بک مارک', ar: 'حفظ', hi: 'बुकमार्क' },
  bookmarked: { en: 'Saved', ur: 'محفوظ', ar: 'محفوظة', hi: 'सहेजा गया' },
  useMyLocation: {
    en: 'Use Device GPS',
    ur: 'جی پی ایس لوکیشن استعمال کریں',
    ar: 'استخدم موقع GPS',
    hi: 'जीपीएस लोकेशन उपयोग करें',
  },
  scheduleAzan: {
    en: 'Schedule Prayer Alerts',
    ur: 'اذان الرٹس سیٹ کریں',
    ar: 'جدولة تنبيهات الأذان',
    hi: 'अज़ान अलर्ट सेट करें',
  },
  playAzan: {
    en: 'Preview Azan',
    ur: 'اذان سنیں',
    ar: 'استمع للأذان',
    hi: 'अज़ान सुनें',
  },
  stopAzan: {
    en: 'Stop Azan',
    ur: 'اذان بند کریں',
    ar: 'إيقاف الأذان',
    hi: 'अज़ान रोकें',
  },
  findNearbyMosques: {
    en: 'Find Nearby Mosques (OpenStreetMap)',
    ur: 'قریبی مساجد تلاش کریں (اوپن اسٹریٹ میپ)',
    ar: 'ابحث عن المساجد القريبة',
    hi: 'नज़दीकी मस्जिदें खोजें (OpenStreetMap)',
  },
  tapToCount: {
    en: 'Tap to Count',
    ur: 'گنتی کے لیے ٹیپ کریں',
    ar: 'انقر للتسبيح',
    hi: 'गिनती के लिए टैप करें',
  },
  resetCounter: {
    en: 'Reset',
    ur: 'ری سیٹ',
    ar: 'إعادة تعيين',
    hi: 'रीसेट',
  },
  businessAcademy: {
    en: 'Islamic Business Academy',
    ur: 'اسلامی بزنس اکیڈمی',
    ar: 'أكاديمية الأعمال الإسلامية',
    hi: 'इस्लामी बिज़नेस अकादमी',
  },
  huqooqAcademy: {
    en: 'Huqooq-ul-Ibad Academy',
    ur: 'حقوق العباد اکیڈمی',
    ar: 'أكاديمية حقوق العباد',
    hi: 'हुक़ूक़-उल-इबाद अकादमी',
  },
  lecturesCatalog: {
    en: 'Quran Learning & Lectures',
    ur: 'تعلیم القرآن و بیانات',
    ar: 'تعليم القرآن والمحاضرات',
    hi: 'क़ुरआन शिक्षा व व्याख्यान',
  },
  hajjUmrahGuide: {
    en: 'Hajj & Umrah Academy',
    ur: 'حج و عمرہ اکیڈمی',
    ar: 'أكاديمية الحج والعمرة',
    hi: 'हज व उमराह अकादमी',
  },
  bookmarksTitle: {
    en: 'Saved Bookmarks',
    ur: 'محفوظ بک مارکس',
    ar: 'العلامات المحفوظة',
    hi: 'सहेजे गए बुकमार्क',
  },
  offlineStorageTitle: {
    en: 'Offline Storage & Sync',
    ur: 'آف لائن اسٹوریج اور مطابقت پذیری',
    ar: 'التخزين بدون إنترنت والمزامنة',
    hi: 'ऑफ़लाइन स्टोरेज और सिंक',
  },
  languageTitle: {
    en: 'Global Application Language',
    ur: 'ایپ کی زبان منتخب کریں',
    ar: 'لغة التطبيق العامة',
    hi: 'एप्लिकेशन की भाषा चुनें',
  },
  installApp: {
    en: 'Install Web App',
    ur: 'ویب ایپ انسٹال کریں',
    ar: 'تثبيت التطبيق',
    hi: 'वेब ऐप इंस्टॉल करें',
  },
};

export function t(key: keyof typeof UI_STRINGS, lang: AppLanguage): string {
  return UI_STRINGS[key]?.[lang] ?? UI_STRINGS[key]?.en ?? key;
}
