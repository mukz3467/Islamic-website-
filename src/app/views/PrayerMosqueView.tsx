import { useEffect, useState } from 'react';
import {
  Bell,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Square,
  Volume2,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/translations';
import { t } from '../../i18n/translations';
import { GLOBAL_CITIES, calculateQiblaMetrics } from '../../data/content';
import QiblaCompass3D from '../../components/QiblaCompass3D';
import {
  playAzanAudio,
  requestUserLocation,
  safeOpenExternalHttpsUrl,
  schedulePrayerAlerts,
  stopAudioStream,
} from '../../bridge/nativeBridge';

interface MosqueResult {
  id: number;
  name: string;
  lat: number;
  lon: number;
  distanceKm: number;
}

interface PrayerMosqueViewProps {
  lang: AppLanguage;
  selectedCityId: string;
  azanMuezzin: 'makkah' | 'madina' | 'fajr';
  onChangeCity: (cityId: string) => void;
  onChangeMuezzin: (m: 'makkah' | 'madina' | 'fajr') => void;
  isOnline: boolean;
  initialFocus?: 'prayer' | 'mosques';
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export default function PrayerMosqueView({
  lang,
  selectedCityId,
  azanMuezzin,
  onChangeCity,
  onChangeMuezzin,
  isOnline,
  initialFocus = 'prayer',
}: PrayerMosqueViewProps) {
  const [customCoords, setCustomCoords] = useState<{ lat: number; lon: number; label: string } | null>(null);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [azanPlaying, setAzanPlaying] = useState(false);

  // Mosque finder state
  const [mosques, setMosques] = useState<MosqueResult[]>([]);
  const [loadingMosques, setLoadingMosques] = useState(false);
  const [mosqueError, setMosqueError] = useState<string | null>(null);

  useEffect(() => {
    return () => stopAudioStream();
  }, []);

  const cityProfile = GLOBAL_CITIES.find((c) => c.id === selectedCityId) ?? GLOBAL_CITIES[0];
  const activeLat = customCoords?.lat ?? cityProfile.lat;
  const activeLon = customCoords?.lon ?? cityProfile.lon;
  const activeLabel = customCoords?.label ?? `${cityProfile.city}, ${cityProfile.country}`;
  const qibla = calculateQiblaMetrics(activeLat, activeLon);

  const handleRequestGps = async () => {
    setLocationMessage('Requesting device GPS location...');
    try {
      const res = await requestUserLocation();
      setCustomCoords({
        lat: res.lat,
        lon: res.lon,
        label: `GPS (${res.lat.toFixed(3)}, ${res.lon.toFixed(3)})`,
      });
      setLocationMessage(`Live location acquired via ${res.source === 'android-native' ? 'Android GPS' : 'Browser GPS'}.`);
    } catch (err) {
      setLocationMessage(err instanceof Error ? err.message : 'Location permission declined.');
    }
  };

  const handleToggleAzan = () => {
    if (azanPlaying) {
      stopAudioStream();
      setAzanPlaying(false);
      return;
    }
    const ok = playAzanAudio(azanMuezzin, () => setAzanPlaying(false));
    if (ok) setAzanPlaying(true);
  };

  const handleScheduleAlerts = () => {
    const res = schedulePrayerAlerts({
      city: activeLabel,
      muezzin: azanMuezzin,
      times: cityProfile.times,
    });
    setAlertMessage(res.message);
  };

  const handleSearchMosques = async () => {
    if (!isOnline) {
      setMosqueError('Mosque Finder requires an internet connection to query OpenStreetMap.');
      return;
    }
    setLoadingMosques(true);
    setMosqueError(null);

    try {
      const query = `[out:json][timeout:12];(node["amenity"="place_of_worship"]["religion"="muslim"](around:6000,${activeLat},${activeLon});way["amenity"="place_of_worship"]["religion"="muslim"](around:6000,${activeLat},${activeLon}););out center 18;`;
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      if (!res.ok) throw new Error('OpenStreetMap directory temporarily unavailable.');
      const json = (await res.json()) as {
        elements?: Array<{
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: { name?: string; 'name:en'?: string };
        }>;
      };

      const mapped: MosqueResult[] = (json.elements ?? [])
        .map((el) => {
          const mLat = el.lat ?? el.center?.lat;
          const mLon = el.lon ?? el.center?.lon;
          if (typeof mLat !== 'number' || typeof mLon !== 'number') return null;
          return {
            id: el.id,
            name: el.tags?.name || el.tags?.['name:en'] || 'Local Masjid',
            lat: mLat,
            lon: mLon,
            distanceKm: haversineKm(activeLat, activeLon, mLat, mLon),
          };
        })
        .filter((x): x is MosqueResult => x !== null)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 12);

      setMosques(mapped);
      if (mapped.length === 0) {
        setMosqueError('No mosques found within 6 km of this location on OpenStreetMap.');
      }
    } catch {
      setMosqueError('Unable to reach OpenStreetMap right now. Please try again shortly.');
    } finally {
      setLoadingMosques(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Prayer Times & Qibla Section */}
      <section className={initialFocus === 'mosques' ? 'order-2' : ''}>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#e6cb7a]">
                  {activeLabel}
                </p>
                <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4f1e8]">
                  {t('navPrayer', lang)}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleRequestGps}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#d4af37]/35 bg-[#082018] px-4 py-2 text-xs font-medium text-[#e6cb7a] hover:border-[#d4af37]"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>{t('useMyLocation', lang)}</span>
              </button>
            </div>

            {locationMessage && (
              <p className="text-xs text-[#b7c6bd]">{locationMessage}</p>
            )}

            {/* City Presets */}
            <div className="flex flex-wrap gap-1.5">
              {GLOBAL_CITIES.map((city) => {
                const selected = !customCoords && city.id === selectedCityId;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      setCustomCoords(null);
                      onChangeCity(city.id);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      selected
                        ? 'bg-[#d4af37] text-[#041510]'
                        : 'border border-[#d4af37]/20 bg-[#082018] text-[#b7c6bd] hover:text-[#f4f1e8]'
                    }`}
                  >
                    {city.city}
                  </button>
                );
              })}
            </div>

            {/* Prayer Schedule Table */}
            <div className="rounded-xl border border-[#d4af37]/20 bg-[#082018] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4af37]/15 pb-3 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-[#f4f1e8]">
                  <Compass className="h-4 w-4 text-[#d4af37]" />
                  <span>Qibla Bearing</span>
                </span>
                <span className="text-[#e6cb7a] tabular-nums">
                  {qibla.bearingDeg}° {qibla.cardinal} · {qibla.distanceKm.toLocaleString()} km to Makkah
                </span>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-2 text-center">
                {(Object.entries(cityProfile.times) as [string, string][]).map(([name, time]) => (
                  <div key={name} className="rounded-md bg-[#041510]/70 px-2 py-3">
                    <p className="text-[11px] text-[#b7c6bd]">{name}</p>
                    <p className="mt-1 text-sm font-semibold text-[#f4f1e8] tabular-nums">
                      {time}
                    </p>
                  </div>
                ))}
              </div>

              {/* Azan Selection & Native Alert Scheduler */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#d4af37]/15 pt-4">
                <div className="flex items-center gap-1.5">
                  {(['makkah', 'madina', 'fajr'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onChangeMuezzin(m)}
                      className={`rounded px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                        azanMuezzin === m
                          ? 'bg-[#d4af37] text-[#041510]'
                          : 'border border-[#d4af37]/20 text-[#b7c6bd] hover:text-[#f4f1e8]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleAzan}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#d4af37]/35 bg-[#041510] px-3.5 py-1.5 text-xs font-medium text-[#e6cb7a] hover:border-[#d4af37]"
                  >
                    {azanPlaying ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    <span>{azanPlaying ? t('stopAzan', lang) : t('playAzan', lang)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleScheduleAlerts}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#d4af37] px-4 py-1.5 text-xs font-semibold text-[#041510] hover:bg-[#e6cb7a]"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    <span>{t('scheduleAzan', lang)}</span>
                  </button>
                </div>
              </div>

              {alertMessage && (
                <p className="mt-3 text-xs text-[#e6cb7a]">{alertMessage}</p>
              )}
            </div>
          </div>

          {/* Interactive 3D Qibla Compass */}
          <div className="lg:col-span-5">
            <div className="h-[390px] w-full">
              <QiblaCompass3D bearingDeg={qibla.bearingDeg} cityLabel={activeLabel} />
            </div>
          </div>
        </div>
      </section>

      {/* OpenStreetMap Live Mosque Finder */}
      <section className="rounded-xl border border-[#d4af37]/20 bg-[#082018] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#e6cb7a]">OpenStreetMap Directory</p>
            <h3 className="font-display mt-1 text-2xl font-semibold text-[#f4f1e8]">
              {t('navMosques', lang)}
            </h3>
          </div>

          <button
            type="button"
            disabled={loadingMosques}
            onClick={handleSearchMosques}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#d4af37] px-5 py-2.5 text-xs font-semibold text-[#041510] hover:bg-[#e6cb7a] disabled:opacity-60"
          >
            <MapPin className="h-4 w-4" />
            <span>
              {loadingMosques ? 'Querying OpenStreetMap...' : t('findNearbyMosques', lang)}
            </span>
          </button>
        </div>

        {mosqueError && (
          <p className="mt-4 text-xs text-[#e6cb7a]">{mosqueError}</p>
        )}

        {mosques.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mosques.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#d4af37]/15 bg-[#041510]/70 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#f4f1e8]">{m.name}</p>
                  <p className="mt-0.5 text-xs text-[#b7c6bd] tabular-nums">
                    {m.distanceKm} km away
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    safeOpenExternalHttpsUrl(
                      `https://www.openstreetmap.org/?mlat=${m.lat}&mlon=${m.lon}#map=17/${m.lat}/${m.lon}`,
                    )
                  }
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/30 text-[#e6cb7a] hover:border-[#d4af37]"
                  aria-label={`Open map for ${m.name}`}
                >
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
