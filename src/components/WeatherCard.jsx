import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  Tooltip,
  XAxis,
} from 'recharts';
import {
  MapPin,
  CloudRain,
  Sun,
  Cloud,
  Wind,
  Droplets,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from 'lucide-react';

function renderWeatherIcon(iconType) {
  switch (iconType) {
    case 'rain':
    case 'rain-heavy':
    case 'drizzle':
    case 'storm':
      return <CloudRain size={24} className="accent-cyan" />;
    case 'sun':
    case 'sun-cloud':
      return <Sun size={24} className="accent-amber" />;
    default:
      return <Cloud size={24} className="accent-indigo" />;
  }
}

export default function WeatherCard({
  location,
  weather,
  loading,
  error,
  recommendation,
  onOpenLocationModal,
  onRefreshWeather,
  theme,
}) {
  const tempDeltaPositive = (weather?.tempDelta ?? 0) >= 0;
  const rainDeltaPositive = (weather?.rainProbDelta ?? 0) >= 0;

  return (
    <section className="glass-panel card weather-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Cuaca Setempat</h2>
          <p className="card-subtitle location-inline">
            <MapPin size={12} className="accent-cyan" />
            <span>
              {location?.name || 'Malang'}
              {location?.admin1 ? `, ${location.admin1}` : ''}
            </span>
          </p>
        </div>
        <div className="weather-header-actions">
          <button
            type="button"
            className="icon-btn-sm"
            onClick={onRefreshWeather}
            title="Muat ulang cuaca"
            disabled={loading}
          >
            <RefreshCw size={13} className={loading ? 'spin' : ''} />
          </button>
          <button
            type="button"
            className="text-pill-btn"
            onClick={onOpenLocationModal}
          >
            Ubah Lokasi
          </button>
        </div>
      </div>

      {error && (
        <div className="weather-error-banner">
          {error} Menampilkan data terakhir yang tersedia.
        </div>
      )}

      {loading && !weather ? (
        <div className="weather-skeleton">
          <div className="skel-line skel-lg" />
          <div className="skel-line skel-md" />
          <div className="skel-box" />
        </div>
      ) : weather ? (
        <>
          <div className="weather-hero">
            <div className="weather-main">
              <div className="weather-icon-orb">
                {renderWeatherIcon(weather.weatherIcon)}
              </div>
              <div>
                <div className="weather-temp">
                  {Number(weather.temperature).toFixed(1)}°C
                </div>
                <div className="weather-cond">{weather.conditionLabel}</div>
              </div>
            </div>

            <div className="weather-metrics-mini">
              <div className="w-metric">
                <Droplets size={13} className="accent-cyan" />
                <span>{weather.humidity}%</span>
              </div>
              <div className="w-metric">
                <CloudRain size={13} className="accent-indigo" />
                <span>{weather.rainProbability}%</span>
              </div>
              <div className="w-metric">
                <Wind size={13} className="accent-emerald" />
                <span>{weather.windSpeed} km/j</span>
              </div>
            </div>
          </div>

          {/* Change Over Time comparison */}
          <div className="change-over-time">
            <div className="cot-header">
              <span>Perubahan dari Waktu ke Waktu (Open-Meteo)</span>
              <div className="cot-deltas">
                <span
                  className={`delta-chip ${
                    tempDeltaPositive ? 'delta-warm' : 'delta-cool'
                  }`}
                >
                  {tempDeltaPositive ? (
                    <ArrowUpRight size={11} />
                  ) : (
                    <ArrowDownRight size={11} />
                  )}
                  {tempDeltaPositive ? '+' : ''}
                  {weather.tempDelta}°C
                </span>
                <span
                  className={`delta-chip ${
                    rainDeltaPositive ? 'delta-rain' : 'delta-dry'
                  }`}
                >
                  {rainDeltaPositive ? (
                    <ArrowUpRight size={11} />
                  ) : (
                    <ArrowDownRight size={11} />
                  )}
                  Hujan {rainDeltaPositive ? '+' : ''}
                  {weather.rainProbDelta}%
                </span>
              </div>
            </div>

            <div className="cot-chart-wrap">
              <ResponsiveContainer width="100%" height={78}>
                <LineChart
                  data={weather.hourlyTrend || []}
                  margin={{ top: 6, right: 8, left: 8, bottom: 0 }}
                >
                  <XAxis
                    dataKey="time"
                    tick={{
                      fill: theme === 'dark' ? '#94a3b8' : '#64748b',
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val, name) => [
                      name === 'temperature' ? `${val}°C` : `${val}%`,
                      name === 'temperature' ? 'Suhu Luar' : 'Peluang Hujan',
                    ]}
                    contentStyle={{
                      background:
                        theme === 'dark'
                          ? 'rgba(15, 20, 32, 0.92)'
                          : 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid rgba(129, 140, 248, 0.35)',
                      borderRadius: '10px',
                      color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="temperature"
                    stroke="#fbbf24"
                    strokeWidth={2}
                    dot={{ r: 2.5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rainProb"
                    stroke="#38bdf8"
                    strokeWidth={1.8}
                    strokeDasharray="4 3"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Automatic Watering Recommendation */}
          <div className={`rec-banner rec-${recommendation?.tone || 'success'}`}>
            <Sparkles size={15} className="rec-icon" />
            <div>
              <div className="rec-title">{recommendation?.title}</div>
              <div className="rec-text">{recommendation?.text}</div>
            </div>
          </div>
        </>
      ) : (
        <div className="weather-empty">
          Data cuaca belum tersedia. Klik muat ulang atau pilih lokasi lain.
        </div>
      )}
    </section>
  );
}
