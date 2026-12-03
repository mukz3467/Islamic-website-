# Noor-e-Hidayat — Hybrid Cloud App Architecture Migration Audit & Integration Guide

## Phase 1: Real Repository Audit (`mukz3467/Noor-e-hidayat-8`)
Audited commit: `e47a8a77d87f58ba91a68b83250a692ad7906cab`

- **Android Application ID (preserved)**: `com.aistudio.noorehidayat.dyfcff`
- **Namespace (preserved)**: `com.example`
- **Signing & Workflows (preserved)**: `signingConfigs` in `app/build.gradle.kts`, `.github/workflows/build-apk.yml`, `.github/workflows/deploy-download-page.yml`
- **Existing 27 Native Jetpack Compose Screens (preserved as offline fallback)**:
  `Home`, `QuranList`, `QuranReader`, `LiveStream`, `Lectures`, `Learning`, `MoreHub`, `Hadith`, `PrayerTimes`, `Qibla`, `Zakat`, `Duas`, `Tasbeeh`, `Calendar`, `Podcasts`, `Bookmarks`, `RamadanCompanion`, `AsmaUlHusna`, `HajjUmrah`, `MosqueFinder`, `Seerah`, `MissedSalahTracker`, `StoriesOfProphets`, `BusinessAcademy`, `HuqooqAcademy`, `ShifaRuqyah`, `SinsEncyclopedia`, plus `Settings`.
- **Verified Authentic Assets Migrated to Central Web App (`public/data/`)**:
  - 114 complete Quran Surahs (`surah_1.json` .. `surah_114.json`, 4 editions: `quran-uthmani`, `ur.jalandhry`, `en.sahih`, `hi.farooq`) + `index.json`
  - Islamic Business Academy (`business_lessons_l1.json`, `business_lessons_l2.json`, `business_contracts_part1.json`, `business_contracts_part2.json`, `business_sectors_1_6.json`)
  - Huqooq-ul-Ibad Academy (`huqooq_dept1_rights_1_15.json`, `huqooq_dept2_faraid.json`, `huqooq_dept4_akhlaq.json`)
  - Hajj & Umrah Academy (`hajj_stage1_foundations.json` .. `hajj_stage6_duas.json`)
  - Verified Islamic Lectures Channel Catalog (`channel_catalog_v1.json`, 328 channels in English, Urdu, Arabic, Hindi)
  - Verified Audio (`azan_makkah.mp3`, `azan_madina.mp3`, `azan_fajr.mp3`, and Mishary Alafasy Surah recitations)

## Phases 2–5: Completed in This Workspace
1. **Central Hosted Web Application (`#/app` & Landing Page)**:
   - Existing emerald & gold download landing page preserved at `#/`, showcasing all 9 clean 1:1 square app screenshots and official GitHub Releases APK button.
   - Full Hybrid Cloud Web App runs at `#/app` (`quran`, `prayer`, `mosques`, `duas`, `academies`, `hajj`, `settings`) in 4 languages (`English`, `اردو`, `العربية`, `हिन्दी`) with RTL/LTR support.
2. **Offline Storage, PWA & Automatic Web Updates**:
   - `vite-plugin-pwa` with `registerType: 'prompt'`, Workbox runtime caching for Quran/Academies/Audio/Screens, offline connectivity banner, and automatic update notification bar (`Update Now`).
   - IndexedDB (`src/lib/offlineDb.ts`) persists downloaded Surahs, bookmarks, language, Tasbeeh counts, and Azan preferences.
3. **Hardened Android WebView & Native Bridge (`android-hybrid/`)**:
   - `HybridWebViewScreen.kt` loads `https://mukz3467.github.io/Noor-e-hidayat-9/#/app`, restricts navigation to trusted HTTPS origin (`mukz3467.github.io/Noor-e-hidayat-9/`), disables `file://` and `content://` access, blocks mixed content, handles back button and fullscreen video, and provides one-tap fallback to preserved native Compose screens.
   - `NoorNativeBridge.kt` validates the caller's origin on every `@JavascriptInterface` call and enforces strict input allowlists before delegating to existing native managers.

## Phases 6–7: Steps to Deploy in `mukz3467/Noor-e-hidayat-9`
Because this AI Studio sandbox does not have GitHub write credentials or an Android SDK/Gradle build environment, complete deployment from your repository:

1. Copy this web project (excluding `android-hybrid/` and `node_modules/`) into `web/` in `mukz3467/Noor-e-hidayat-9`.
2. Copy `android-hybrid/HybridWebViewScreen.kt` to `app/src/main/java/com/example/ui/screens/hybrid/HybridWebViewScreen.kt`.
3. Copy `android-hybrid/NoorNativeBridge.kt` to `app/src/main/java/com/example/data/hybrid/NoorNativeBridge.kt`.
4. Wire `HybridWebViewScreen` as the primary cloud route in `MainActivity.kt` with `onOpenNativeOfflineFallback` pointing to existing `Screen.Home` (keeping all 27 native screens intact) and connect `NoorNativeBridge` callbacks to your existing `PrayerNotificationManager`, `QuranAudioManager`, and `AppLocationManager`.
5. Replace `.github/workflows/deploy-download-page.yml` with `android-hybrid/deploy-download-page.yml` (do not modify `build-apk.yml` or `signingConfigs`).
6. Commit and push to `main` to trigger both GitHub Pages deployment and the signed Android APK workflow.
