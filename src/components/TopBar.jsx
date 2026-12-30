import React, { useEffect, useRef, useState } from 'react';
import {
  Sprout,
  Settings,
  UserRound,
  ChevronDown,
  LogOut,
  Sun,
  Moon,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { getSoilCondition } from '../utils/plantMetrics';

export default function TopBar({
  device,
  weather,
  theme,
  onToggleTheme,
  onOpenSettings,
  onLogout,
  connectionStatus,
  thresholds,
}) {
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef(null);
  const soil = getSoilCondition(
    device?.moisture ?? 0,
    thresholds.start,
    thresholds.stop
  );
  const displayTemp =
    device?.temperature !== null && device?.temperature !== undefined
      ? device.temperature
      : weather?.temperature ?? '--';

  const statusText =
    connectionStatus === 'connected'
      ? 'Live'
      : connectionStatus === 'demo'
      ? 'Mode Demo'
      : 'Terputus';

  useEffect(() => {
    const handleOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="topbar glass-panel">
      {/* Left: Brand */}
      <div className="topbar-brand">
        <div className="brand-logo" aria-hidden="true">
          <Sprout size={20} strokeWidth={2.2} />
        </div>
        <div className="brand-text">
          <span className="brand-name">AgroSense</span>
          <span className="brand-sub">Smart Watering IoT</span>
        </div>
      </div>

      {/* Center: Status Strip */}
      <div className="status-strip" aria-label="Ringkasan status perangkat">
        <div className="strip-item">
          <span className="strip-label">Mode</span>
          <span
            className={`strip-badge ${
              device?.auto_mode ? 'badge-emerald' : 'badge-amber'
            }`}
          >
            {device?.auto_mode ? 'AUTO' : 'MANUAL'}
          </span>
        </div>
        <span className="strip-divider" />
        <div className="strip-item">
          <span className="strip-label">Suhu</span>
          <span className="strip-value">
            {displayTemp !== '--' ? `${Number(displayTemp).toFixed(1)}°C` : '--'}
          </span>
        </div>
        <span className="strip-divider" />
        <div className="strip-item">
          <span className="strip-label">Tanah</span>
          <span className="strip-value" style={{ color: soil.color }}>
            {device?.moisture ?? 0}%
          </span>
        </div>
        <span className="strip-divider" />
        <div className="strip-item strip-summary">
          <span
            className="pulse-dot"
            style={{
              backgroundColor: device?.pump_on ? '#719aa7' : soil.color,
            }}
          />
          <span className="strip-value">
            {device?.pump_on ? 'Pompa Aktif' : soil.labelId}
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="topbar-actions">
        <div
          className={`conn-pill conn-${connectionStatus}`}
          title={`Status koneksi: ${statusText}`}
        >
          {connectionStatus === 'error' ? (
            <WifiOff size={13} />
          ) : (
            <Wifi size={13} />
          )}
          <span className="conn-label">{statusText}</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label="Pengaturan dashboard"
          onClick={onOpenSettings}
          title="Pengaturan Dashboard"
        >
          <Settings size={17} />
        </button>

        <div className="profile-wrapper" ref={profileRef}>
          <button
            type="button"
            className="profile-pill"
            onClick={() => setShowProfile((prev) => !prev)}
            aria-label="Profil pengguna"
            aria-expanded={showProfile}
          >
            <UserRound size={15} />
            <span>Admin</span>
            <ChevronDown size={13} />
          </button>
          {showProfile && (
            <div className="profile-popover">
              <div className="profile-info">
                <strong>Admin</strong>
                <span>AgroSense Dashboard</span>
              </div>
              <button
                type="button"
                className="profile-logout"
                onClick={() => {
                  setShowProfile(false);
                  onLogout();
                }}
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          className="icon-btn"
          aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

      </div>
    </header>
  );
}
