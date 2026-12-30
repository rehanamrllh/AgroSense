import React from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { Activity } from 'lucide-react';

export default function EnvironmentRadarCard({ data, theme }) {
  const avgScore = data.length
    ? Math.round(data.reduce((acc, item) => acc + item.value, 0) / data.length)
    : 0;

  const gridStroke =
    theme === 'dark' ? 'rgba(255, 255, 255, 0.11)' : 'rgba(15, 23, 42, 0.14)';
  const labelFill = theme === 'dark' ? '#cbd5e1' : '#334155';

  return (
    <section className="glass-panel card radar-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Kesehatan Lingkungan</h2>
          <p className="card-subtitle">Indeks multi-parameter tanaman</p>
        </div>
        <div className="score-chip">
          <Activity size={13} />
          <span>{avgScore}/100</span>
        </div>
      </div>

      <div className="radar-wrapper">
        <ResponsiveContainer width="100%" height={240}>
          <RadarChart cx="50%" cy="52%" outerRadius="72%" data={data}>
            <PolarGrid stroke={gridStroke} radialLines={true} />
            <PolarAngleAxis
              dataKey="metric"
              tick={{ fill: labelFill, fontSize: 12, fontWeight: 500 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={false}
              axisLine={false}
            />
            <Radar
              name="Skor"
              dataKey="value"
              stroke="#34d399"
              strokeWidth={2.2}
              fill="url(#radarEmerald)"
              fillOpacity={0.65}
              dot={{ r: 3.5, fill: '#22d3ee', strokeWidth: 0 }}
            />
            <defs>
              <linearGradient id="radarEmerald" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.18} />
              </linearGradient>
            </defs>
            <Tooltip
              formatter={(value) => [`${value} / 100`, 'Skor']}
              contentStyle={{
                background:
                  theme === 'dark'
                    ? 'rgba(15, 20, 32, 0.92)'
                    : 'rgba(255, 255, 255, 0.95)',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                borderRadius: '10px',
                color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                fontSize: '12px',
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="radar-legend-grid">
        {data.map((item) => (
          <div key={item.metric} className="mini-stat-pill">
            <span className="mini-stat-label">{item.metric}</span>
            <span className="mini-stat-val">{item.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
