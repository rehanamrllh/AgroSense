import React from 'react';
import { Sliders, Droplet, Power, ShieldAlert } from 'lucide-react';
import { THRESHOLD_START, THRESHOLD_STOP } from '../lib/constants';
import { getSoilCondition } from '../utils/plantMetrics';

function ModeToggle({ device, isUpdating, onSetMode }) {
  return (
    <div className="segmented-toggle" role="group" aria-label="Mode operasi">
      <button
        type="button"
        className={`seg-btn ${device?.auto_mode ? 'seg-btn-active' : ''}`}
        disabled={isUpdating}
        onClick={() => onSetMode(true)}
      >
        AUTO
      </button>
      <button
        type="button"
        className={`seg-btn ${!device?.auto_mode ? 'seg-btn-active' : ''}`}
        disabled={isUpdating}
        onClick={() => onSetMode(false)}
      >
        MANUAL
      </button>
    </div>
  );
}

function PumpButtons({ device, isUpdating, onSetPump }) {
  return (
    <div className="pump-btn-row">
      <button
        type="button"
        className={`pump-btn pump-btn-on ${
          device?.pump_on ? 'is-selected' : ''
        }`}
        disabled={isUpdating}
        onClick={() => onSetPump(true)}
      >
        PUMP ON
      </button>
      <button
        type="button"
        className={`pump-btn pump-btn-off ${
          !device?.pump_on ? 'is-selected' : ''
        }`}
        disabled={isUpdating}
        onClick={() => onSetPump(false)}
      >
        PUMP OFF
      </button>
    </div>
  );
}

export default function WateringControlCard({
  device,
  isUpdating,
  onSetMode,
  onSetPump,
  thresholds,
}) {
  const moisture = Math.max(0, Math.min(100, Number(device?.moisture ?? 0)));
  const thresholdStart = thresholds?.start ?? THRESHOLD_START;
  const thresholdStop = thresholds?.stop ?? THRESHOLD_STOP;
  const soil = getSoilCondition(moisture, thresholdStart, thresholdStop);

  return (
    <>
    <section className="glass-panel card control-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Condition Score & Control</h2>
          <p className="card-subtitle">Risiko kekeringan & relay pompa</p>
        </div>
        <span
          className="mini-badge"
          style={{
            color: soil.color,
            background: soil.bg,
            borderColor: `${soil.color}40`,
          }}
        >
          <ShieldAlert size={12} /> {soil.labelId}
        </span>
      </div>

      {/* Risk summary */}
      <div className="risk-summary">
        <div>
          <span className="risk-label">Watering Risk Index</span>
          <div className="risk-headline" style={{ color: soil.color }}>
            {soil.riskLabel}
          </div>
        </div>
        <div className="risk-score-box">
          <span className="risk-score-num">{soil.riskScore}</span>
          <span className="risk-score-unit">/100</span>
        </div>
      </div>

      {/* Segmented Range Bar */}
      <div className="range-bar-container">
        <div className="range-bar">
          <div className="range-seg seg-dry" style={{ width: '40%' }} />
          <div className="range-seg seg-ideal" style={{ width: '40%' }} />
          <div className="range-seg seg-wet" style={{ width: '20%' }} />
          <div
            className="range-marker"
            style={{ left: `${moisture}%`, borderColor: soil.color }}
            title={`Kelembapan saat ini: ${moisture}%`}
          />
        </div>
        <div className="range-labels">
          <span>Kering (0–39%)</span>
          <span>Ideal (40–79%)</span>
          <span>Basah (80%+)</span>
        </div>
      </div>

      {/* Threshold Summary */}
      <div className="threshold-row">
        <div className="threshold-chip">
          <Droplet size={12} className="accent-amber" />
          <span>Start &lt; {thresholdStart}%</span>
        </div>
        <div className="threshold-chip">
          <Droplet size={12} className="accent-cyan" />
          <span>Stop &ge; {thresholdStop}%</span>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="control-section">
        <div className="control-label-row">
          <span className="control-label">
            <Sliders size={13} /> Mode Operasi
          </span>
          <span className="muted-xs">
            {device?.auto_mode ? 'Otomatis aktif' : 'Kontrol manual aktif'}
          </span>
        </div>
        <ModeToggle
          device={device}
          isUpdating={isUpdating}
          onSetMode={onSetMode}
        />
      </div>

      {/* Pump ON / OFF Buttons (selalu interaktif, otomatis beralih ke MANUAL saat ditekan) */}
      <div className="control-section">
        <div className="control-label-row">
          <span className="control-label">
            <Power size={13} /> Kontrol Pompa Manual
          </span>
          <span className="muted-xs">
            {device?.auto_mode ? 'Klik akan pindah ke MANUAL' : 'Siap dikontrol'}
          </span>
        </div>
        <PumpButtons
          device={device}
          isUpdating={isUpdating}
          onSetPump={onSetPump}
        />
      </div>
    </section>

    <aside className="mobile-control-island" aria-label="Kontrol pompa cepat">
      <div className="mobile-island-header">
        <span className="mobile-island-title">
          <Sliders size={14} /> Kontrol Pompa
        </span>
        <span className="mobile-island-status">
          {device?.auto_mode ? 'AUTO' : 'MANUAL'} ·{' '}
          {device?.pump_on ? 'PUMP ON' : 'PUMP OFF'}
        </span>
      </div>
      <div className="mobile-island-grid">
        <ModeToggle
          device={device}
          isUpdating={isUpdating}
          onSetMode={onSetMode}
        />
        <PumpButtons
          device={device}
          isUpdating={isUpdating}
          onSetPump={onSetPump}
        />
      </div>
    </aside>
    </>
  );
}
