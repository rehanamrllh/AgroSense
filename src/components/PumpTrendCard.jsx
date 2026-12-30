import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Power, Clock, TrendingUp } from 'lucide-react';
import { HARDWARE_PINS } from '../lib/constants';
import { formatUpdateAge } from '../utils/plantMetrics';

export default function PumpTrendCard({ device, history, pumpStartedAt, theme }) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [updateTick, setUpdateTick] = useState(Date.now());

  useEffect(() => {
    if (!device?.pump_on || !pumpStartedAt) {
      setElapsedSec(0);
      return;
    }
    const update = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - pumpStartedAt) / 1000)));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [device?.pump_on, pumpStartedAt]);

  useEffect(() => {
    const timer = setInterval(() => setUpdateTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDuration = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const gridStroke =
    theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
  const tickColor = theme === 'dark' ? '#94a3b8' : '#64748b';

  return (
    <section className="hero-right-stack">
      {/* Compact Pump Metric Card */}
      <div className="glass-panel card pump-mini-card">
        <div className="pump-mini-top">
          <div className="pump-title-group">
            <div
              className={`pump-icon-box ${device?.pump_on ? 'pump-active' : ''}`}
            >
              <Power size={18} />
            </div>
            <div>
              <h2 className="card-title">Status Pompa</h2>
              <p className="card-subtitle">
                Relay {HARDWARE_PINS.relayModel} · {HARDWARE_PINS.relayPump}
              </p>
            </div>
          </div>
          <span
            className={`relay-badge ${
              device?.pump_on ? 'relay-on' : 'relay-off'
            }`}
          >
            {device?.pump_on ? 'ON' : 'OFF'}
          </span>
        </div>

        <div className="pump-meta-row">
          <div className="pump-meta-item">
            <Clock size={13} className="muted-icon" />
            <span className="pump-meta-label">
              {device?.pump_on ? 'Durasi Siram' : 'Update Terakhir'}
            </span>
            <span className="pump-meta-val">
              {device?.pump_on
                ? formatDuration(elapsedSec)
                : formatUpdateAge(device?.updated_at, updateTick)}
            </span>
          </div>
        </div>
      </div>

      {/* Soil Moisture Trend Chart */}
      <div className="glass-panel card trend-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Tren Kelembapan</h2>
            <p className="card-subtitle">Riwayat pembacaan sensor (%)</p>
          </div>
          <div className="trend-chip">
            <TrendingUp size={13} />
            <span>{history.length} titik</span>
          </div>
        </div>

        <div className="trend-chart-wrap">
          <ResponsiveContainer width="100%" height={175}>
            <AreaChart
              data={history}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="moistureArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#719aa7" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#719aa7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridStroke}
              />
              <XAxis
                dataKey="time"
                tick={{ fill: tickColor, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: tickColor, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, 'Kelembapan']}
                contentStyle={{
                  background:
                    theme === 'dark'
                      ? 'rgba(15, 20, 32, 0.92)'
                      : 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(34, 211, 238, 0.35)',
                  borderRadius: '10px',
                  color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="moisture"
                stroke="#719aa7"
                strokeWidth={2.3}
                fill="url(#moistureArea)"
                activeDot={{ r: 5, fill: '#78a38f', strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
