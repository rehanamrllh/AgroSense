import React from 'react';
import { BrainCircuit, ArrowUpRight, CheckCircle2, AlertTriangle } from 'lucide-react';

const metricColors = {
  Tanah: '#78a38f',
  Suhu: '#b09a70',
  Udara: '#719aa7',
  Cuaca: '#858b99',
};

function getStatus(score) {
  if (score >= 80) return 'Optimal';
  if (score >= 65) return 'Stabil';
  return 'Perlu perhatian';
}

export default function EnvironmentRadarCard({ data, recommendation }) {
  const avgScore = data.length
    ? Math.round(data.reduce((acc, item) => acc + item.value, 0) / data.length)
    : 0;
  const status = getStatus(avgScore);
  const signals = data.filter((item) => item.metric !== 'Kestabilan').slice(0, 4);
  const tone = recommendation?.tone;
  const isWarning = tone === 'danger' || tone === 'warning';

  return (
    <section className="glass-panel card decision-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Decision Center</h2>
          <p className="card-subtitle">Prioritas & aksi tanaman saat ini</p>
        </div>
        <div className="score-chip">
          <BrainCircuit size={13} />
          <span>{avgScore}/100</span>
        </div>
      </div>

      <div className="decision-overview">
        <div
          className="decision-score"
          style={{ '--decision-score': `${avgScore * 3.6}deg` }}
          aria-label={`Skor keseluruhan ${avgScore} dari 100`}
        >
          <div className="decision-score-inner">
            <strong>{avgScore}</strong>
            <span>{status}</span>
          </div>
        </div>
        <div className="decision-primary">
          <span className="decision-eyebrow">Prioritas saat ini</span>
          <strong>{recommendation?.title || 'Status Sistem'}</strong>
          <p>{recommendation?.text || 'Semua sensor bekerja normal.'}</p>
        </div>
      </div>

      <div className={`decision-action decision-${tone || 'ok'}`}>
        <div className="decision-action-icon">
          {isWarning ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
        </div>
        <div>
          <span>Aksi disarankan</span>
          <strong>
            {isWarning
              ? 'Tinjau kondisi utama sebelum mengambil tindakan.'
              : 'Pertahankan pemantauan dan lanjutkan mode aktif.'}
          </strong>
        </div>
        <ArrowUpRight size={16} />
      </div>

      <div className="decision-signals">
        <div className="decision-signals-title">
          <span>Sinyal aktif</span>
          <span>Nilai / status</span>
        </div>
        {signals.map((item) => {
          const color = metricColors[item.metric] || '#78a38f';
          return (
            <div className="decision-signal" key={item.metric}>
              <div className="decision-signal-label">
                <span style={{ background: color }} />
                {item.metric}
              </div>
              <div className="decision-signal-track">
                <span
                  style={{
                    width: `${item.value}%`,
                    background: color,
                  }}
                />
              </div>
              <strong>{item.value}</strong>
            </div>
          );
        })}
      </div>
    </section>
  );
}
