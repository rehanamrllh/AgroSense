import React from 'react';
import { CloudRain, Cpu, Droplets, Gauge } from 'lucide-react';
import { THRESHOLD_START, THRESHOLD_STOP } from '../lib/constants';
import { getSoilCondition } from '../utils/plantMetrics';

export default function MoistureGauge({ device, weather, thresholds }) {
  const moisture = Math.max(0, Math.min(100, Number(device?.moisture ?? 0)));
  const rawValue = device?.raw_value ?? 0;
  const thresholdStart = thresholds?.start ?? THRESHOLD_START;
  const thresholdStop = thresholds?.stop ?? THRESHOLD_STOP;
  const soil = getSoilCondition(moisture, thresholdStart, thresholdStop);

  // Geometri busur semi-lingkaran (180 derajat)
  const size = 340;
  const cx = size / 2;
  const cy = 188;
  const radius = 128;

  // Sudut dari 180° (kiri) ke 0° (kanan)
  const startAngle = 180;
  const endAngle = 0;
  const totalSweep = startAngle - endAngle; // 180

  const polarToCartesian = (angleDeg, r = radius) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad),
    };
  };

  const describeArc = (fromPct, toPct, r = radius) => {
    const a1 = startAngle - (fromPct / 100) * totalSweep;
    const a2 = startAngle - (toPct / 100) * totalSweep;
    const p1 = polarToCartesian(a1, r);
    const p2 = polarToCartesian(a2, r);
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 0 1 ${p2.x.toFixed(
      2
    )} ${p2.y.toFixed(2)}`;
  };

  const markerAngle = startAngle - (moisture / 100) * totalSweep;
  const markerPos = polarToCartesian(markerAngle, radius);

  // Titik threshold pada busur
  const startTickOuter = polarToCartesian(
    startAngle - (thresholdStart / 100) * totalSweep,
    radius + 16
  );
  const startTickInner = polarToCartesian(
    startAngle - (thresholdStart / 100) * totalSweep,
    radius - 12
  );
  const stopTickOuter = polarToCartesian(
    startAngle - (thresholdStop / 100) * totalSweep,
    radius + 16
  );
  const stopTickInner = polarToCartesian(
    startAngle - (thresholdStop / 100) * totalSweep,
    radius - 12
  );

  // Ticks dekoratif di sekeliling dalam busur
  const ticks = Array.from({ length: 21 }, (_, i) => i * 5);

  const rainLabel = weather
    ? weather.isRainingNow
      ? 'Hujan'
      : `${weather.rainProbability}%`
    : '--';

  return (
    <section className="glass-panel card gauge-card">
      <div className="gauge-top-row">
        <span className="eyebrow">
          <Droplets size={13} /> Soil Moisture Sensor
        </span>
        <span
          className="condition-badge"
          style={{
            color: soil.color,
            background: soil.bg,
            borderColor: `${soil.color}44`,
          }}
        >
          {soil.label} · {soil.labelId}
        </span>
      </div>

      <div className="gauge-stage">
        <svg
          viewBox="0 0 340 220"
          className="gauge-svg"
          role="img"
          aria-label={`Kelembapan tanah ${moisture} persen, status ${soil.label}`}
        >
          <defs>
            <linearGradient id="soilArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b77878" />
              <stop offset="40%" stopColor="#b09a70" />
              <stop offset="68%" stopColor="#78a38f" />
              <stop offset="100%" stopColor="#719aa7" />
            </linearGradient>
            <filter id="glowMarker" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle background halo */}
          <path
            d={describeArc(0, 100, radius + 12)}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="1"
          />

          {/* Track arc */}
          <path
            d={describeArc(0, 100)}
            fill="none"
            stroke="var(--gauge-track)"
            strokeWidth="20"
            strokeLinecap="round"
          />

          {/* Active arc */}
          {moisture > 0 && (
            <path
              d={describeArc(0, moisture)}
              fill="none"
              stroke="url(#soilArcGrad)"
              strokeWidth="20"
              strokeLinecap="round"
              style={{
                transition: 'all 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          )}

          {/* Ticks */}
          {ticks.map((pct) => {
            const ang = startAngle - (pct / 100) * totalSweep;
            const p1 = polarToCartesian(ang, radius - 18);
            const p2 = polarToCartesian(ang, radius - (pct % 20 === 0 ? 27 : 23));
            return (
              <line
                key={pct}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={
                  pct % 20 === 0 ? 'var(--text-muted)' : 'var(--border-subtle)'
                }
                strokeWidth={pct % 20 === 0 ? 1.8 : 1}
              />
            );
          })}

          {/* Threshold ticks */}
          <line
            x1={startTickInner.x}
            y1={startTickInner.y}
            x2={startTickOuter.x}
            y2={startTickOuter.y}
            stroke="#b09a70"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          <line
            x1={stopTickInner.x}
            y1={stopTickInner.y}
            x2={stopTickOuter.x}
            y2={stopTickOuter.y}
            stroke="#719aa7"
            strokeWidth="2"
            strokeDasharray="3 2"
          />

          {/* Glowing marker dot */}
          <circle
            cx={markerPos.x}
            cy={markerPos.y}
            r="10"
            fill={soil.color}
            opacity="0.28"
            filter="url(#glowMarker)"
          />
          <circle
            cx={markerPos.x}
            cy={markerPos.y}
            r="6"
            fill="#ffffff"
            stroke={soil.color}
            strokeWidth="3"
          />
        </svg>

        {/* Central Value Readout */}
        <div className="gauge-center-readout">
          <div className="gauge-number">
            {Math.round(moisture)}
            <span className="gauge-unit">%</span>
          </div>
          <div className="gauge-caption">Kelembapan Tanah</div>
          <div className="gauge-subnote">
            GPIO 34 · {device?.pump_on ? 'Menyiram aktif' : 'Standby'}
          </div>
        </div>
      </div>

      {/* Floating Metric Nodes around arc */}
      <div className="gauge-nodes">
        <div className="gauge-node">
          <Cpu size={14} className="accent-indigo" />
          <div>
            <span className="node-label">ADC Raw</span>
            <span className="node-val">{rawValue}</span>
          </div>
        </div>
        <div className="gauge-node">
          <Gauge size={14} className="accent-amber" />
          <div>
            <span className="node-label">Start</span>
            <span className="node-val">&lt; {thresholdStart}%</span>
          </div>
        </div>
        <div className="gauge-node">
          <Gauge size={14} className="accent-cyan" />
          <div>
            <span className="node-label">Stop</span>
            <span className="node-val">&ge; {thresholdStop}%</span>
          </div>
        </div>
        <div className="gauge-node">
          <CloudRain size={14} className="accent-emerald" />
          <div>
            <span className="node-label">Hujan</span>
            <span className="node-val">{rainLabel}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
