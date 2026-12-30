import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import TopBar from './components/TopBar';
import EnvironmentRadarCard from './components/EnvironmentRadarCard';
import MoistureGauge from './components/MoistureGauge';
import PumpTrendCard from './components/PumpTrendCard';
import WateringControlCard from './components/WateringControlCard';
import SensorParamsCard from './components/SensorParamsCard';
import WeatherCard from './components/WeatherCard';
import LoginScreen from './components/LoginScreen';
import SettingsModal from './components/SettingsModal';

import {
  INITIAL_DEMO_DEVICE,
  THEME_STORAGE_KEY,
  THRESHOLD_START,
  THRESHOLD_STOP,
} from './lib/constants';
import { isSupabaseConfigured } from './lib/supabaseClient';
import {
  fetchDeviceState,
  updateDeviceControl,
  subscribeDeviceState,
} from './services/deviceService';
import {
  loadSavedLocation,
  saveLocation,
  fetchLocalWeather,
} from './services/weatherService';
import {
  computeEnvironmentRadar,
  getWateringRecommendation,
  seedMoistureHistory,
} from './utils/plantMetrics';

const THRESHOLD_STORAGE_KEY = 'agrosense-thresholds';

function loadThresholds() {
  try {
    const saved = JSON.parse(localStorage.getItem(THRESHOLD_STORAGE_KEY));
    if (
      Number.isFinite(saved?.start) &&
      Number.isFinite(saved?.stop) &&
      saved.start >= 1 &&
      saved.start < 99 &&
      saved.stop > saved.start &&
      saved.stop <= 99
    ) {
      return saved;
    }

  } catch {
    // Gunakan ambang default.
  }
  return { start: THRESHOLD_START, stop: THRESHOLD_STOP };
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem('agrosense-auth') === 'true';
    } catch {
      return false;
    }
  });
  const [thresholds, setThresholds] = useState(loadThresholds);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || 'dark';
    } catch {
      return 'dark';
    }
  });

  const [device, setDevice] = useState(INITIAL_DEMO_DEVICE);
  const [connectionStatus, setConnectionStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'demo'
  );
  const [deviceError, setDeviceError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [history, setHistory] = useState(() =>
    seedMoistureHistory(INITIAL_DEMO_DEVICE.moisture)
  );
  const historySeededRef = useRef(false);
  const lastControlRef = useRef({ at: 0, auto_mode: null, pump_on: null });
  const [pumpStartedAt, setPumpStartedAt] = useState(null);

  const [location, setLocation] = useState(() => loadSavedLocation());
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');

  // Terapkan tema ke elemen root HTML
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Abaikan
    }
  }, [theme]);

  const pushHistoryPoint = useCallback((moistureValue) => {
    const now = new Date();
    const label = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setHistory((prev) => {
      const next = [...prev, { time: label, moisture: Math.round(moistureValue) }];
      return next.slice(-16);
    });
  }, []);

  const applyDeviceData = useCallback(
    (next) => {
      if (!next) return;
      const now = Date.now();
      const isRecentLocalControl = now - lastControlRef.current.at < 3000;
      const merged = isRecentLocalControl
        ? {
            ...next,
            auto_mode:
              lastControlRef.current.auto_mode !== null
                ? lastControlRef.current.auto_mode
                : next.auto_mode,
            pump_on:
              lastControlRef.current.pump_on !== null
                ? lastControlRef.current.pump_on
                : next.pump_on,
          }
        : next;

      setDevice((prev) => {
        if (merged.pump_on && !prev.pump_on) {
          setPumpStartedAt(Date.now());
        } else if (!merged.pump_on && prev.pump_on) {
          setPumpStartedAt(null);
        }
        return merged;
      });

      if (!historySeededRef.current) {
        historySeededRef.current = true;
        setHistory(seedMoistureHistory(merged.moisture));
      } else {
        pushHistoryPoint(merged.moisture);
      }
    },
    [pushHistoryPoint]
  );

  // Fetch awal + Realtime + Polling fallback Supabase
  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      const result = await fetchDeviceState();
      if (!active) return;
      if (result.error) {
        setDeviceError(result.error);
        setConnectionStatus('error');
      } else if (result.data) {
        setDeviceError('');
        setConnectionStatus(result.source === 'demo' ? 'demo' : 'connected');
        applyDeviceData(result.data);
      }
    };

    loadInitial();

    const unsubscribe = subscribeDeviceState(
      (updated) => {
        if (!active) return;
        setDeviceError('');
        setConnectionStatus('connected');
        applyDeviceData(updated);
      },
      (status) => {
        if (!active) return;
        if (status === 'connected' || status === 'demo' || status === 'error') {
          setConnectionStatus(status);
        }
      }
    );

    const pollInterval = setInterval(async () => {
      if (!isSupabaseConfigured) return;
      const result = await fetchDeviceState();
      if (!active) return;
      if (result.data) {
        setDeviceError('');
        setConnectionStatus('connected');
        applyDeviceData(result.data);
      } else if (result.error) {
        setDeviceError(result.error);
      }
    }, 10000);

    return () => {
      active = false;
      unsubscribe();
      clearInterval(pollInterval);
    };
  }, [applyDeviceData]);

  // Ambil cuaca dari Open-Meteo setiap kali lokasi berubah
  const loadWeather = useCallback(async (loc) => {
    if (!loc) return;
    setWeatherLoading(true);
    setWeatherError('');
    try {
      const data = await fetchLocalWeather(loc.latitude, loc.longitude);
      setWeather(data);
    } catch (err) {
      setWeatherError(err?.message || 'Gagal memuat cuaca dari Open-Meteo.');
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(location);
    const interval = setInterval(() => loadWeather(location), 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [location, loadWeather]);

  // Demo mode simulation: sedikit fluktuasi kelembapan saat pompa ON
  useEffect(() => {
    if (isSupabaseConfigured || !device.pump_on) return;
    const sim = setInterval(() => {
      setDevice((prev) => {
        const nextMoisture = Math.min(98, prev.moisture + 2);
        const nextRaw = Math.max(850, prev.raw_value - 65);
        pushHistoryPoint(nextMoisture);
        return {
          ...prev,
          moisture: nextMoisture,
          raw_value: nextRaw,
          updated_at: new Date().toISOString(),
        };
      });
    }, 2500);
    return () => clearInterval(sim);
  }, [device.pump_on, pushHistoryPoint]);

  const handleSelectLocation = (nextLoc) => {
    setLocation(nextLoc);
    saveLocation(nextLoc);
  };

  const handleSetMode = async (autoMode) => {
    setIsUpdating(true);
    setDeviceError('');
    lastControlRef.current = {
      at: Date.now(),
      auto_mode: autoMode,
      pump_on: null,
    };
    const optimistic = {
      ...device,
      auto_mode: autoMode,
      message: autoMode
        ? 'Mode AUTO diaktifkan dari dashboard.'
        : 'Mode MANUAL diaktifkan dari dashboard.',
      updated_at: new Date().toISOString(),
    };
    setDevice(optimistic);

    const res = await updateDeviceControl({
      auto_mode: autoMode,
      message: optimistic.message,
    });
    if (res.error) {
      lastControlRef.current = { at: 0, auto_mode: null, pump_on: null };
      setDeviceError(res.error);
    } else if (res.source === 'supabase' && res.data) {
      setDevice(res.data);
    }
    setIsUpdating(false);
  };

  const handleSetPump = async (pumpOn) => {
    setIsUpdating(true);
    setDeviceError('');
    // Pastikan kontrol pompa tidak pernah terblokir saat mode AUTO aktif:
    // otomatis beralih ke MANUAL dan ubah status relay sesuai tombol.
    const patch = {
      auto_mode: false,
      pump_on: pumpOn,
      message: pumpOn
        ? 'Pompa dinyalakan manual dari dashboard.'
        : 'Pompa dimatikan manual dari dashboard.',
    };
    lastControlRef.current = {
      at: Date.now(),
      auto_mode: false,
      pump_on: pumpOn,
    };

    if (pumpOn && !device.pump_on) setPumpStartedAt(Date.now());
    if (!pumpOn) setPumpStartedAt(null);

    setDevice((prev) => ({
      ...prev,
      ...patch,
      updated_at: new Date().toISOString(),
    }));

    const res = await updateDeviceControl(patch);
    if (res.error) {
      lastControlRef.current = { at: 0, auto_mode: null, pump_on: null };
      setDeviceError(res.error);
    } else if (res.source === 'supabase' && res.data) {
      setDevice(res.data);
    }
    setIsUpdating(false);
  };

  const radarData = useMemo(
    () => computeEnvironmentRadar(device, weather),
    [device, weather]
  );

  const recommendation = useMemo(
    () => getWateringRecommendation(
      device,
      weather,
      thresholds.start,
      thresholds.stop
    ),
    [device, weather, thresholds]
  );

  const handleSaveThresholds = (next) => {
    setThresholds(next);
    try {
      localStorage.setItem(THRESHOLD_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // State tetap aktif sampai refresh.
    }
  };

  const handleLogin = () => {
    try {
      sessionStorage.setItem('agrosense-auth', 'true');
    } catch {
      // Sesi tetap aktif sampai refresh jika sessionStorage tidak tersedia.
    }
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem('agrosense-auth');
    } catch {
      // State tetap kembali ke login.
    }
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <main className="dashboard-container">
        <TopBar
          device={device}
          weather={weather}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onLogout={handleLogout}
          connectionStatus={connectionStatus}
          thresholds={thresholds}
        />

        {!isSupabaseConfigured && (
          <div className="status-banner">
            <span>
              <strong>Mode Demo Aktif:</strong> Variabel lingkungan{' '}
              <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>{' '}
              belum dikonfigurasi. Kontrol UI tetap berfungsi secara simulasi.
            </span>
          </div>
        )}

        {deviceError && (
          <div className="status-banner status-banner-error">
            <span>
              <strong>Koneksi Supabase:</strong> {deviceError}
            </span>
          </div>
        )}

        {/* Hero Section (3 Columns) */}
        <div className="hero-grid">
          <EnvironmentRadarCard data={radarData} recommendation={recommendation} />
          <MoistureGauge device={device} weather={weather} thresholds={thresholds} />
          <PumpTrendCard
            device={device}
            history={history}
            pumpStartedAt={pumpStartedAt}
            theme={theme}
          />
        </div>

        {/* Bottom Section (3 Columns) */}
        <div className="bottom-grid">
          <WateringControlCard
            device={device}
            isUpdating={isUpdating}
            onSetMode={handleSetMode}
            onSetPump={handleSetPump}
            thresholds={thresholds}
          />
          <SensorParamsCard device={device} weather={weather} />
          <WeatherCard
            location={location}
            weather={weather}
            loading={weatherLoading}
            error={weatherError}
            recommendation={recommendation}
            onRefreshWeather={() => loadWeather(location)}
            theme={theme}
          />
        </div>

        <footer className="dashboard-footer">
          AgroSense · ESP32 Smart Plant Watering System · Data cuaca oleh Open-Meteo
          (bebas API key)
        </footer>
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        thresholds={thresholds}
        onSaveThresholds={handleSaveThresholds}
        location={location}
        onSaveLocation={handleSelectLocation}
      />
    </div>
  );
}
