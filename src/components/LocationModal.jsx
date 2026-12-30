import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  MapPin,
  Navigation,
  Loader2,
  Compass,
  RotateCcw,
} from 'lucide-react';
import { DEFAULT_LOCATION } from '../lib/constants';
import {
  searchLocationsByName,
  detectLocationViaBrowser,
} from '../services/weatherService';

export default function LocationModal({
  isOpen,
  currentLocation,
  onClose,
  onSelectLocation,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState('');

  const [latInput, setLatInput] = useState(String(currentLocation?.latitude ?? -7.9797));
  const [lonInput, setLonInput] = useState(String(currentLocation?.longitude ?? 112.6304));
  const [customName, setCustomName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLatInput(String(currentLocation?.latitude ?? -7.9797));
      setLonInput(String(currentLocation?.longitude ?? 112.6304));
      setError('');
    }
  }, [isOpen, currentLocation]);

  useEffect(() => {
    if (!isOpen) return;
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      setError('');
      try {
        const list = await searchLocationsByName(query);
        setResults(list);
      } catch (err) {
        setError(err.message || 'Gagal mencari kota.');
      } finally {
        setSearching(false);
      }
    }, 420);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

  if (!isOpen) return null;

  const handleUseGps = async () => {
    setGpsLoading(true);
    setError('');
    try {
      const detected = await detectLocationViaBrowser();
      onSelectLocation(detected);
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal mengambil lokasi GPS.');
    } finally {
      setGpsLoading(false);
    }
  };

  const handleApplyCoords = (e) => {
    e.preventDefault();
    const lat = Number(latInput);
    const lon = Number(lonInput);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      setError('Latitude harus berupa angka antara -90 dan 90.');
      return;
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      setError('Longitude harus berupa angka antara -180 dan 180.');
      return;
    }

    onSelectLocation({
      name: customName.trim() || `Koordinat (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
      admin1: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
      country: '',
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lon.toFixed(4)),
      source: 'manual',
    });
    onClose();
  };

  const handleResetDefault = () => {
    onSelectLocation(DEFAULT_LOCATION);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Pilih lokasi cuaca">
      <div className="modal-card glass-panel">
        <div className="modal-header">
          <div>
            <h2 className="card-title">Weather Location Settings</h2>
            <p className="card-subtitle">
              Lokasi aktif: {currentLocation?.name} ({currentLocation?.latitude},{' '}
              {currentLocation?.longitude})
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Tutup modal lokasi"
          >
            <X size={17} />
          </button>
        </div>

        {/* GPS & Reset Quick Buttons */}
        <div className="modal-quick-actions">
          <button
            type="button"
            className="btn-primary-glass"
            onClick={handleUseGps}
            disabled={gpsLoading}
          >
            {gpsLoading ? (
              <Loader2 size={15} className="spin" />
            ) : (
              <Navigation size={15} />
            )}
            <span>Gunakan Lokasi Saat Ini</span>
          </button>
          <button
            type="button"
            className="btn-secondary-glass"
            onClick={handleResetDefault}
          >
            <RotateCcw size={14} />
            <span>Reset Malang</span>
          </button>
        </div>

        {error && <div className="modal-error">{error}</div>}

        {/* City Search via Open-Meteo Geocoding */}
        <div className="modal-section">
          <label htmlFor="city-search" className="modal-label">
            Cari Nama Kota (Open-Meteo Geocoding)
          </label>
          <div className="search-input-wrap">
            <Search size={15} className="search-icon" />
            <input
              id="city-search"
              type="text"
              className="glass-input"
              placeholder="Contoh: Surabaya, Bandung, Jakarta, Yogyakarta..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {searching && <Loader2 size={15} className="spin search-spinner" />}
          </div>

          {results.length > 0 && (
            <ul className="search-results">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="search-result-item"
                    onClick={() => {
                      onSelectLocation(item);
                      onClose();
                    }}
                  >
                    <MapPin size={14} className="accent-cyan" />
                    <div className="sr-text">
                      <span className="sr-name">{item.name}</span>
                      <span className="sr-meta">
                        {[item.admin1, item.country].filter(Boolean).join(', ')} ·{' '}
                        {item.latitude}, {item.longitude}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {!searching && query.trim().length >= 2 && results.length === 0 && !error && (
            <p className="muted-xs" style={{ marginTop: 8 }}>
              Tidak ditemukan kota yang cocok untuk &ldquo;{query}&rdquo;.
            </p>
          )}
        </div>

        {/* Manual Coordinates */}
        <form className="modal-section" onSubmit={handleApplyCoords}>
          <div className="modal-label">
            <Compass size={13} /> Input Koordinat Manual (Lat / Lon)
          </div>
          <div className="coord-grid">
            <input
              type="text"
              className="glass-input"
              placeholder="Nama label (opsional)"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
            <div className="coord-pair">
              <input
                type="number"
                step="any"
                className="glass-input"
                placeholder="Latitude"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                required
              />
              <input
                type="number"
                step="any"
                className="glass-input"
                placeholder="Longitude"
                value={lonInput}
                onChange={(e) => setLonInput(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-secondary-glass">
              Terapkan Koordinat
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
