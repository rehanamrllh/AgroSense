import React, { useEffect, useState } from 'react';
import { X, SlidersHorizontal, MapPin, Search, Loader2, LockKeyhole } from 'lucide-react';
import { searchLocationsByName } from '../services/weatherService';

export default function SettingsModal({
  isOpen,
  onClose,
  thresholds,
  onSaveThresholds,
  location,
  onSaveLocation,
}) {
  const [tab, setTab] = useState('threshold');
  const [start, setStart] = useState(String(thresholds.start));
  const [stop, setStop] = useState(String(thresholds.stop));
  const [thresholdError, setThresholdError] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [locationResults, setLocationResults] = useState([]);
  const [locationSearching, setLocationSearching] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setStart(String(thresholds.start));
    setStop(String(thresholds.stop));
    setLocationQuery('');
    setLocationResults([]);
    setThresholdError('');
    setLocationError('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setPasswordSuccess('');
  }, [isOpen, thresholds, location]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
      htmlOverflow: document.documentElement.style.overflow,
    };
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.position = previous.position;
      document.body.style.top = previous.top;
      document.body.style.width = previous.width;
      document.body.style.overflow = previous.overflow;
      document.documentElement.style.overflow = previous.htmlOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || tab !== 'location' || locationQuery.trim().length < 2) {
      setLocationResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLocationSearching(true);
      setLocationError('');
      try {
        setLocationResults(await searchLocationsByName(locationQuery));
      } catch (error) {
        setLocationError(error?.message || 'Gagal mencari lokasi.');
      } finally {
        setLocationSearching(false);
      }
    }, 420);
    return () => clearTimeout(timer);
  }, [isOpen, tab, locationQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const saveThresholds = () => {
    const nextStart = Number(start);
    const nextStop = Number(stop);
    if (
      !Number.isFinite(nextStart) ||
      !Number.isFinite(nextStop) ||
      nextStart < 1 ||
      nextStart >= 99 ||
      nextStop <= nextStart ||
      nextStop > 99
    ) {
      setThresholdError('Start 1–98%, stop harus lebih besar dari start dan ≤99%.');
      return;
    }
    setThresholdError('');
    onSaveThresholds({ start: nextStart, stop: nextStop });
  };

  const savePassword = () => {
    let savedPassword = 'password';
    try {
      savedPassword = localStorage.getItem('agrosense-password') || 'password';
    } catch {
      // Password default tetap dipakai jika localStorage tidak tersedia.
    }
    if (currentPassword !== savedPassword) {
      setPasswordError('Password lama salah.');
      setPasswordSuccess('');
      return;
    }
    if (newPassword.length < 4) {
      setPasswordError('Password baru minimal 4 karakter.');
      setPasswordSuccess('');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password baru tidak sama.');
      setPasswordSuccess('');
      return;
    }
    try {
      localStorage.setItem('agrosense-password', newPassword);
    } catch {
      setPasswordError('Password gagal disimpan di browser.');
      setPasswordSuccess('');
      return;
    }
    setPasswordError('');
    setPasswordSuccess('Password berhasil diganti.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="settings-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="settings-header">
          <div>
            <h2 id="settings-title">Pengaturan Dashboard</h2>
            <p>Atur ambang kelembapan dan lokasi cuaca.</p>
          </div>
          <button type="button" className="settings-close" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="settings-tabs" role="tablist">
          <button type="button" className={tab === 'threshold' ? 'active' : ''} onClick={() => setTab('threshold')}>
            <SlidersHorizontal size={14} /> Ambang
          </button>
          <button type="button" className={tab === 'location' ? 'active' : ''} onClick={() => setTab('location')}>
            <MapPin size={14} /> Lokasi
          </button>
          <button type="button" className={tab === 'password' ? 'active' : ''} onClick={() => setTab('password')}>
            <LockKeyhole size={14} /> Password
          </button>
        </div>

        <div className="settings-content">
          {tab === 'threshold' && (
            <div className="settings-section">
              <h3>Ambang kelembapan tanah</h3>
              <p>Start: pompa mulai disarankan. Stop: pompa sebaiknya berhenti.</p>
              <label>
                Start (%)
                <input type="number" min="1" max="98" value={start} onChange={(event) => setStart(event.target.value)} />
              </label>
              <label>
                Stop (%)
                <input type="number" min="2" max="99" value={stop} onChange={(event) => setStop(event.target.value)} />
              </label>
              {thresholdError && <div className="settings-error">{thresholdError}</div>}
              <button type="button" className="settings-save" onClick={saveThresholds}>Simpan Ambang</button>
            </div>
          )}

          {tab === 'location' && (
            <div className="settings-section">
              <h3>Lokasi cuaca</h3>
              <p>Cari nama desa, kecamatan, kota, atau kabupaten. Koordinat diambil otomatis.</p>
              <div className="settings-location-current">
                <MapPin size={14} />
                <span>Lokasi aktif: <strong>{location?.name || 'Malang'}</strong></span>
              </div>
              <label>
                Cari lokasi
                <div className="settings-location-search">
                  <Search size={15} />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(event) => setLocationQuery(event.target.value)}
                    placeholder="Contoh: Pakisaji, Malang..."
                  />
                  {locationSearching && <Loader2 size={15} className="spin" />}
                </div>
              </label>
              {locationQuery.trim().length >= 2 && !locationSearching && locationResults.length === 0 && !locationError && (
                <div className="settings-location-empty">Lokasi tidak ditemukan.</div>
              )}

              {locationResults.length > 0 && (
                <div className="settings-location-results">
                  {locationResults.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => {
                        onSaveLocation(item);
                        setLocationQuery('');
                        setLocationResults([]);
                      }}
                    >
                      <MapPin size={14} />
                      <span>
                        <strong>{item.name}</strong>
                        <small>{[item.admin1, item.country].filter(Boolean).join(', ')}</small>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {locationError && <div className="settings-error">{locationError}</div>}
            </div>
          )}

          {tab === 'password' && (
            <div className="settings-section">
              <h3>Ganti password login</h3>
              <p>Password baru digunakan saat login berikutnya. Password default awal adalah `password`.</p>
              <label>
                Password lama
                <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" />
              </label>
              <label>
                Password baru
                <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" />
              </label>
              <label>
                Konfirmasi password baru
                <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" />
              </label>
              {passwordError && <div className="settings-error">{passwordError}</div>}
              {passwordSuccess && <div className="settings-success">{passwordSuccess}</div>}
              <button type="button" className="settings-save" onClick={savePassword}>Simpan Password</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
