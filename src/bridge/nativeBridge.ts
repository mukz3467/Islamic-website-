export interface NativeLocationResult {
  lat: number;
  lon: number;
  source: 'android-native' | 'browser-gps';
}

export interface PrayerSchedulePayload {
  city: string;
  muezzin: 'makkah' | 'madina' | 'fajr';
  times: Record<string, string>;
}

interface AndroidNoorBridge {
  getAppInfo?: () => string;
  schedulePrayerNotifications?: (scheduleJson: string) => boolean;
  playAzan?: (muezzin: string) => boolean;
  stopAzan?: () => void;
  requestLocation?: () => void;
  startQiblaSensor?: () => void;
  stopQiblaSensor?: () => void;
  vibrate?: (durationMs: number) => void;
  playBackgroundAudio?: (url: string, title: string) => boolean;
  pauseBackgroundAudio?: () => void;
  saveOfflineContent?: (key: string, jsonPayload: string) => boolean;
  readOfflineContent?: (key: string) => string | null;
  openExternalUrl?: (url: string) => void;
}

declare global {
  interface Window {
    NoorNativeBridge?: AndroidNoorBridge;
    __noorLocationCallback?: (lat: number, lon: number) => void;
    __noorHeadingCallback?: (headingDeg: number) => void;
  }
}

let activeAudioEl: HTMLAudioElement | null = null;

export function isAndroidNativeHost(): boolean {
  return typeof window !== 'undefined' && typeof window.NoorNativeBridge !== 'undefined';
}

export function getRuntimeHostInfo(): {
  host: 'android-webview' | 'web-browser';
  webVersion: string;
  nativeInfo: string | null;
} {
  const webVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
  if (isAndroidNativeHost() && window.NoorNativeBridge?.getAppInfo) {
    try {
      return {
        host: 'android-webview',
        webVersion,
        nativeInfo: window.NoorNativeBridge.getAppInfo(),
      };
    } catch {
      return { host: 'android-webview', webVersion, nativeInfo: null };
    }
  }
  return { host: 'web-browser', webVersion, nativeInfo: null };
}

export function safeOpenExternalHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (isAndroidNativeHost() && window.NoorNativeBridge?.openExternalUrl) {
      window.NoorNativeBridge.openExternalUrl(parsed.toString());
      return true;
    }
    const anchor = document.createElement('a');
    anchor.href = parsed.toString();
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
    return true;
  } catch {
    return false;
  }
}

export function triggerHaptic(durationMs = 22): void {
  const safeDuration = Math.max(5, Math.min(200, Math.round(durationMs)));
  if (isAndroidNativeHost() && window.NoorNativeBridge?.vibrate) {
    try {
      window.NoorNativeBridge.vibrate(safeDuration);
      return;
    } catch {
      // fallback below
    }
  }
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(safeDuration);
    } catch {
      // ignore unsupported browsers
    }
  }
}

export async function requestUserLocation(): Promise<NativeLocationResult> {
  if (isAndroidNativeHost() && window.NoorNativeBridge?.requestLocation) {
    return new Promise((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        delete window.__noorLocationCallback;
        reject(new Error('Location request timed out'));
      }, 12000);

      window.__noorLocationCallback = (lat: number, lon: number) => {
        window.clearTimeout(timeout);
        delete window.__noorLocationCallback;
        resolve({ lat, lon, source: 'android-native' });
      };

      window.NoorNativeBridge?.requestLocation?.();
    });
  }

  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported in this browser.');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          source: 'browser-gps',
        }),
      (err) => reject(new Error(err.message || 'Location permission was declined.')),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  });
}

export function schedulePrayerAlerts(payload: PrayerSchedulePayload): {
  ok: boolean;
  mode: 'android-native' | 'web-notification' | 'unavailable';
  message: string;
} {
  if (isAndroidNativeHost() && window.NoorNativeBridge?.schedulePrayerNotifications) {
    try {
      const ok = window.NoorNativeBridge.schedulePrayerNotifications(JSON.stringify(payload));
      return {
        ok,
        mode: 'android-native',
        message: ok
          ? `Native Android Azan alerts scheduled for ${payload.city}.`
          : 'Android notification permission is required.',
      };
    } catch {
      return {
        ok: false,
        mode: 'android-native',
        message: 'Could not reach Android notification scheduler.',
      };
    }
  }

  if (typeof Notification !== 'undefined') {
    Notification.requestPermission().catch(() => undefined);
    return {
      ok: true,
      mode: 'web-notification',
      message: `Prayer alert preference saved for ${payload.city}. Full background Azan alarms run inside the Android app.`,
    };
  }

  return {
    ok: false,
    mode: 'unavailable',
    message: 'Background Azan scheduling requires the Noor-e-Hidayat Android app.',
  };
}

export function playAudioStream(
  relativeUrl: string,
  title: string,
  onEnded?: () => void,
): boolean {
  stopAudioStream();
  const resolvedUrl = new URL(relativeUrl, window.location.href).toString();

  if (isAndroidNativeHost() && window.NoorNativeBridge?.playBackgroundAudio) {
    try {
      const handled = window.NoorNativeBridge.playBackgroundAudio(resolvedUrl, title);
      if (handled) return true;
    } catch {
      // fall through to HTML5 audio
    }
  }

  try {
    const audio = new Audio(resolvedUrl);
    audio.onended = () => {
      activeAudioEl = null;
      onEnded?.();
    };
    activeAudioEl = audio;
    void audio.play();
    return true;
  } catch {
    return false;
  }
}

export function playAzanAudio(
  muezzin: 'makkah' | 'madina' | 'fajr',
  onEnded?: () => void,
): boolean {
  if (isAndroidNativeHost() && window.NoorNativeBridge?.playAzan) {
    try {
      if (window.NoorNativeBridge.playAzan(muezzin)) return true;
    } catch {
      // fallback to web audio
    }
  }
  const base = import.meta.env.BASE_URL;
  return playAudioStream(`${base}data/audio/azan_${muezzin}.mp3`, `Azan (${muezzin})`, onEnded);
}

export function stopAudioStream(): void {
  if (isAndroidNativeHost()) {
    try {
      window.NoorNativeBridge?.stopAzan?.();
      window.NoorNativeBridge?.pauseBackgroundAudio?.();
    } catch {
      // ignore
    }
  }
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
}

export function mirrorOfflineToNative(key: string, payload: unknown): void {
  if (isAndroidNativeHost() && window.NoorNativeBridge?.saveOfflineContent) {
    try {
      window.NoorNativeBridge.saveOfflineContent(key, JSON.stringify(payload));
    } catch {
      // IndexedDB remains primary web store
    }
  }
}

declare const __APP_VERSION__: string;
