import { DEFAULT_LOCATION, LOCATION_STORAGE_KEY } from '../lib/constants';

const WEATHER_CODE_MAP = {
  0: { label: 'Cerah', short: 'Cerah', isRain: false, icon: 'sun' },
  1: { label: 'Cerah Berawan', short: 'Cerah', isRain: false, icon: 'sun-cloud' },
  2: { label: 'Berawan Sebagian', short: 'Berawan', isRain: false, icon: 'cloud-sun' },
  3: { label: 'Mendung', short: 'Mendung', isRain: false, icon: 'cloud' },
  45: { label: 'Berkabut', short: 'Kabut', isRain: false, icon: 'cloud-fog' },
  48: { label: 'Kabut Embun', short: 'Kabut', isRain: false, icon: 'cloud-fog' },
  51: { label: 'Gerimis Ringan', short: 'Gerimis', isRain: true, icon: 'drizzle' },
  53: { label: 'Gerimis Sedang', short: 'Gerimis', isRain: true, icon: 'drizzle' },
  55: { label: 'Gerimis Lebat', short: 'Gerimis', isRain: true, icon: 'drizzle' },
  61: { label: 'Hujan Ringan', short: 'Hujan', isRain: true, icon: 'rain' },
  63: { label: 'Hujan Sedang', short: 'Hujan', isRain: true, icon: 'rain' },
  65: { label: 'Hujan Lebat', short: 'Hujan', isRain: true, icon: 'rain-heavy' },
  71: { label: 'Salju Ringan', short: 'Salju', isRain: false, icon: 'cloud' },
  80: { label: 'Hujan Lokal Ringan', short: 'Hujan', isRain: true, icon: 'rain' },
  81: { label: 'Hujan Lokal Sedang', short: 'Hujan', isRain: true, icon: 'rain' },
  82: { label: 'Hujan Lokal Deras', short: 'Hujan', isRain: true, icon: 'rain-heavy' },
  95: { label: 'Badai Petir', short: 'Badai', isRain: true, icon: 'storm' },
  96: { label: 'Badai Petir & Es', short: 'Badai', isRain: true, icon: 'storm' },
  99: { label: 'Badai Petir Kuat', short: 'Badai', isRain: true, icon: 'storm' },
};

export function describeWeatherCode(code) {
  return (
    WEATHER_CODE_MAP[code] || {
      label: 'Tidak Diketahui',
      short: 'Berawan',
      isRain: false,
      icon: 'cloud',
    }
  );
}

export function loadSavedLocation() {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return DEFAULT_LOCATION;
    const parsed = JSON.parse(raw);
    const lat = Number(parsed?.latitude);
    const lon = Number(parsed?.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return DEFAULT_LOCATION;
    }
    return {
      name: parsed.name || 'Lokasi Pilihan',
      admin1: parsed.admin1 || '',
      country: parsed.country || '',
      latitude: lat,
      longitude: lon,
      source: parsed.source || 'manual',
    };
  } catch {
    return DEFAULT_LOCATION;
  }
}

export function saveLocation(location) {
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
  } catch {
    // Abaikan error quota localStorage
  }
}

export async function searchLocationsByName(query) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=6&language=id&format=json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Gagal mencari lokasi dari Open-Meteo Geocoding API.');
  }

  const json = await response.json();
  if (!Array.isArray(json.results)) return [];

  return json.results.map((item) => ({
    id: `${item.latitude}-${item.longitude}-${item.name}`,
    name: item.name,
    admin1: item.admin1 || '',
    country: item.country || '',
    latitude: Number(item.latitude.toFixed(4)),
    longitude: Number(item.longitude.toFixed(4)),
    source: 'search',
  }));
}

export async function detectLocationViaBrowser() {
  if (!navigator.geolocation) {
    throw new Error('Browser tidak mendukung fitur Geolokasi.');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = Number(position.coords.latitude.toFixed(4));
        const longitude = Number(position.coords.longitude.toFixed(4));

        // Coba reverse label ringan via Nominatim? Hindari dependensi eksternal tambahan;
        // gunakan koordinat rapi sebagai nama lokasi GPS.
        resolve({
          name: 'Lokasi Saat Ini (GPS)',
          admin1: `${latitude}, ${longitude}`,
          country: '',
          latitude,
          longitude,
          source: 'gps',
        });
      },
      (err) => {
        if (err.code === 1) {
          reject(
            new Error(
              'Izin lokasi ditolak oleh browser. Gunakan pencarian kota atau input koordinat.'
            )
          );
        } else {
          reject(
            new Error(
              'Tidak dapat mendeteksi koordinat GPS saat ini. Menggunakan lokasi tersimpan.'
            )
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      }
    );
  });
}

export async function fetchLocalWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m',
    hourly:
      'temperature_2m,relative_humidity_2m,precipitation_probability,weather_code',
    past_hours: '3',
    forecast_hours: '6',
    timezone: 'auto',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Tidak dapat memuat data cuaca dari Open-Meteo.');
  }

  const data = await response.json();
  const current = data.current || {};
  const hourly = data.hourly || {};
  const times = Array.isArray(hourly.time) ? hourly.time : [];
  const temps = Array.isArray(hourly.temperature_2m) ? hourly.temperature_2m : [];
  const rainProbs = Array.isArray(hourly.precipitation_probability)
    ? hourly.precipitation_probability
    : [];

  const hourlyTrend = times.map((t, idx) => {
    const dt = new Date(t);
    const label = `${String(dt.getHours()).padStart(2, '0')}:00`;
    return {
      time: label,
      temperature: Number(temps[idx] ?? current.temperature_2m ?? 0),
      rainProb: Number(rainProbs[idx] ?? 0),
    };
  });

  // Bandingkan kondisi saat ini dengan 3 jam sebelumnya & proyeksi 3 jam ke depan
  const prevTemp = hourlyTrend[0]?.temperature ?? current.temperature_2m ?? 0;
  const currTemp = Number(current.temperature_2m ?? 0);
  const tempDelta = Number((currTemp - prevTemp).toFixed(1));

  const upcomingRainProbs = rainProbs.slice(Math.min(3, rainProbs.length - 1));
  const maxRainProb = upcomingRainProbs.length
    ? Math.max(...upcomingRainProbs.map((v) => Number(v) || 0))
    : Number(rainProbs[0] ?? 0);

  const currentRainProb = Number(
    rainProbs[Math.min(3, Math.max(0, rainProbs.length - 1))] ?? rainProbs[0] ?? 0
  );

  const prevRainProb = Number(rainProbs[0] ?? 0);
  const rainProbDelta = Math.round(currentRainProb - prevRainProb);

  const weatherMeta = describeWeatherCode(current.weather_code);
  const precipitation = Number(current.precipitation ?? 0);
  const isRainingNow = precipitation > 0 || weatherMeta.isRain;

  return {
    temperature: currTemp,
    humidity: Number(current.relative_humidity_2m ?? 0),
    windSpeed: Number(current.wind_speed_10m ?? 0),
    precipitation,
    weatherCode: Number(current.weather_code ?? 0),
    conditionLabel: weatherMeta.label,
    conditionShort: weatherMeta.short,
    weatherIcon: weatherMeta.icon,
    isRainingNow,
    rainProbability: currentRainProb,
    maxRainProbability: maxRainProb,
    tempDelta,
    rainProbDelta,
    hourlyTrend,
    timezone: data.timezone || 'auto',
    fetchedAt: new Date().toISOString(),
  };
}
