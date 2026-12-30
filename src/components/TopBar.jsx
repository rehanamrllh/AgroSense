import React, { useState, useRef, useEffect } from 'react';
import {
  Sprout,
  Bell,
  Sun,
  Moon,
  MapPin,
  Wifi,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { getSoilCondition, formatRelativeTime } from '../utils/plantMetrics';

export default function TopBar({
  device,
  weather,
  location,
  theme,
  onToggleTheme,
  onOpenLocationModal,
  connectionStatus,
  recommendation,
}) {
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef(null);

  const soil = getSoilCondition(device?.moisture ?? 0);
  const displayTemp =
    device?.temperature !== null && device?.temperature !== undefined
      ? device.temperature
      : weather?.temperature ?? '--';

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotif(false);
      }
    }
    if (showNotif) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showNotif]);

  const statusText =
    connectionStatus === 'connected'
      ? 'Live Supabase'
      : connectionStatus === 'demo'
      ? 'Mode Demo'
      : 'Terputus';

  const alerts = [
    {
      id: 'rec',
      icon:
        recommendation?.tone === 'danger'
          ? 'warn'
          : recommendation?.tone === 'warning'
          ? 'warn'
          : recommendation?.tone === 'info'
          ? 'info'
          : 'ok',
      title: recommendation?.title || 'Status Sistem',
      desc: recommendation?.text || 'Semua sensor bekerja normal.',
      time: formatRelativeTime(device?.updated_at),
    },
    ...(device?.message
      ? [
          {
            id: 'msg',
            icon: 'info',
            title: 'Pesan Perangkat (ESP32)',
            desc: device.message,
            time: formatRelativeTime(device?.updated_at),
          },
        ]
      : []),
  ];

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
              backgroundColor: device?.pump_on ? '#22d3ee' : soil.color,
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

        {/* Notifications */}
        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Notifikasi sistem"
            onClick={() => setShowNotif((prev) => !prev)}
          >
            <Bell size={17} />
            {recommendation?.tone === 'danger' ||
            recommendation?.tone === 'warning' ? (
              <span className="notif-dot" />
            ) : null}
          </button>

          {showNotif && (
            <div className="notif-popover glass-panel">
              <div className="notif-header">
                <span>Notifikasi & Peringatan</span>
                <span className="muted-xs">{alerts.length} item</span>
              </div>
              <div className="notif-list">
                {alerts.map((item) => (
                  <div key={item.id} className="notif-item">
                    <div className={`notif-icon notif-${item.icon}`}>
                      {item.icon === 'warn' ? (
                        <AlertTriangle size={14} />
                      ) : item.icon === 'ok' ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <Info size={14} />
                      )}
                    </div>
                    <div className="notif-body">
                      <div className="notif-title">{item.title}</div>
                      <div className="notif-desc">{item.desc}</div>
                      <div className="notif-time">{item.time}</div>
                    </div>
                  </div>
                ))}
              </div>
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

        {/* Location Profile Pill */}
        <button
          type="button"
          className="location-pill"
          onClick={onOpenLocationModal}
          title="Ubah lokasi cuaca setempat"
        >
          <MapPin size={14} className="accent-cyan" />
          <span className="location-pill-text">{location?.name || 'Malang'}</span>
        </button>
      </div>
    </header>
  );
}
