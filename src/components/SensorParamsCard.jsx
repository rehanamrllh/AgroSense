import React from 'react';
import { Thermometer, Wind, Cpu, Layers } from 'lucide-react';
import { ADC_MAX, HARDWARE_PINS } from '../lib/constants';

export default function SensorParamsCard({ device, weather }) {
  const tempVal =
    device?.temperature !== null && device?.temperature !== undefined
      ? device.temperature
      : weather?.temperature ?? 0;
  const tempIsFromWeather =
    device?.temperature === null || device?.temperature === undefined;

  const humVal =
    device?.humidity !== null && device?.humidity !== undefined
      ? device.humidity
      : weather?.humidity ?? 0;
  const humIsFromWeather =
    device?.humidity === null || device?.humidity === undefined;

  const rawValue = Math.max(0, Math.min(ADC_MAX, Number(device?.raw_value ?? 0)));
  const adcPercent = Math.round((rawValue / ADC_MAX) * 100);

  const soilMoisture = Math.max(0, Math.min(100, Number(device?.moisture ?? 0)));
  const ratioValue = humVal > 0 ? (soilMoisture / humVal).toFixed(2) : '0.00';
  const ratioPct = Math.min(100, Math.round(Number(ratioValue) * 65));

  const params = [
    {
      id: 'temp',
      icon: Thermometer,
      color: '#fbbf24',
      label: 'Suhu Lingkungan',
      sub: tempIsFromWeather ? 'Estimasi Open-Meteo (DHT22 kosong)' : `DHT22 · ${HARDWARE_PINS.dht22}`,
      value: `${Number(tempVal).toFixed(1)}°C`,
      pct: Math.max(5, Math.min(100, Math.round((tempVal / 50) * 100))),
    },
    {
      id: 'hum',
      icon: Wind,
      color: '#38bdf8',
      label: 'Kelembapan Udara',
      sub: humIsFromWeather ? 'Estimasi Open-Meteo (DHT22 kosong)' : `DHT22 · ${HARDWARE_PINS.dht22}`,
      value: `${Math.round(humVal)}%`,
      pct: Math.max(5, Math.min(100, Math.round(humVal))),
    },
    {
      id: 'adc',
      icon: Cpu,
      color: '#818cf8',
      label: 'Nilai ADC Mentah',
      sub: `Sensor Tanah · ${HARDWARE_PINS.soilSensor} (0–${ADC_MAX})`,
      value: `${rawValue}`,
      pct: adcPercent,
    },
    {
      id: 'ratio',
      icon: Layers,
      color: '#34d399',
      label: 'Rasio Tanah vs Udara',
      sub: 'Keseimbangan kelembapan media & udara',
      value: `${ratioValue}x`,
      pct: Math.max(8, ratioPct),
    },
  ];

  return (
    <section className="glass-panel card sensor-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Parameter Sensor (DHT22)</h2>
          <p className="card-subtitle">Pembacaan lingkungan & ADC ESP32</p>
        </div>
        <span className="hw-chip">ESP32</span>
      </div>

      <div className="param-list">
        {params.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="param-row">
              <div className="param-row-top">
                <div className="param-title-wrap">
                  <span
                    className="param-icon"
                    style={{
                      color: item.color,
                      background: `${item.color}1e`,
                    }}
                  >
                    <Icon size={14} />
                  </span>
                  <div>
                    <div className="param-label">{item.label}</div>
                    <div className="param-sub">{item.sub}</div>
                  </div>
                </div>
                <span className="param-value" style={{ color: item.color }}>
                  {item.value}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${item.pct}%`,
                    background: `linear-gradient(90deg, ${item.color}aa, ${item.color})`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="pinout-strip">
        <span>Tanah: {HARDWARE_PINS.soilSensor}</span>
        <span>DHT22: {HARDWARE_PINS.dht22}</span>
        <span>Relay: {HARDWARE_PINS.relayPump}</span>
      </div>
    </section>
  );
}
