import { THRESHOLD_START, THRESHOLD_STOP } from '../lib/constants';

export function getSoilCondition(
  moisture,
  thresholdStart = THRESHOLD_START,
  thresholdStop = THRESHOLD_STOP
) {
  if (moisture < thresholdStart) {
    return {
      key: 'dry',
      label: 'Dry',
      labelId: 'Kering',
      color: '#fb7185',
      bg: 'rgba(251, 113, 133, 0.16)',
      riskLabel: 'Risiko Tinggi — Perlu Disiram',
      riskScore: Math.round(100 - moisture),
    };
  }
  if (moisture < thresholdStop) {
    return {
      key: 'moist',
      label: 'Moist',
      labelId: 'Ideal',
      color: '#34d399',
      bg: 'rgba(52, 211, 153, 0.16)',
      riskLabel: 'Kondisi Stabil & Optimal',
      riskScore: Math.round(Math.max(10, 80 - moisture)),
    };
  }
  return {
    key: 'wet',
    label: 'Wet',
    labelId: 'Basah',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
    riskLabel: 'Cukup Basah — Hindari Siram',
    riskScore: Math.round(Math.max(5, 100 - moisture)),
  };
}

export function getWateringRecommendation(
  device,
  weather,
  thresholdStart = THRESHOLD_START,
  thresholdStop = THRESHOLD_STOP
) {
  const moisture = device?.moisture ?? 0;
  const rainProb = weather?.maxRainProbability ?? weather?.rainProbability ?? 0;
  const isRaining = weather?.isRainingNow ?? false;

  if (isRaining && moisture >= thresholdStart - 5) {
    return {
      tone: 'info',
      title: 'Hujan Terdeteksi',
      text: 'Sedang hujan di lokasi pilihan. Tunda penyiraman manual agar tanah tidak terlalu jenuh air.',
    };
  }

  if (rainProb >= 65 && moisture >= thresholdStart) {
    return {
      tone: 'warning',
      title: 'Peluang Hujan Tinggi',
      text: `Peluang hujan ${rainProb}% dalam beberapa jam ke depan. Disarankan menunda penyiraman manual.`,
    };
  }

  if (moisture < thresholdStart) {
    return {
      tone: 'danger',
      title: 'Butuh Penyiraman',
      text:
        rainProb >= 60
          ? `Tanah kering (${moisture}%), namun ada peluang hujan ${rainProb}%. Siram secukupnya bila tanaman di dalam ruangan.`
          : `Kelembapan tanah rendah (${moisture}% < ${thresholdStart}%). Aktifkan mode AUTO atau nyalakan pompa segera.`,
    };
  }

  if (moisture >= thresholdStop) {
    return {
      tone: 'info',
      title: 'Tanah Sangat Lembap',
      text: `Kelembapan mencapai ${moisture}% (≥ ${thresholdStop}%). Pompa sebaiknya tetap OFF untuk mencegah akar busuk.`,
    };
  }

  return {
    tone: 'success',
    title: 'Kondisi Ideal',
    text: 'Kelembapan tanah berada pada rentang optimal (40%–79%). Pertahankan pemantauan rutin.',
  };
}

export function computeEnvironmentRadar(device, weather) {
  const moisture = device?.moisture ?? 0;
  // Skor kelembapan tanah optimal di kisaran 55–75%
  const soilScore =
    moisture >= 45 && moisture <= 78
      ? Math.round(82 + (1 - Math.abs(moisture - 62) / 20) * 16)
      : Math.max(25, Math.round(100 - Math.abs(moisture - 62) * 1.4));

  const temp = device?.temperature ?? weather?.temperature ?? 26;
  const tempScore = Math.max(
    30,
    Math.min(98, Math.round(100 - Math.abs(temp - 25) * 4.5))
  );

  const airHum = device?.humidity ?? weather?.humidity ?? 65;
  const airHumScore = Math.max(
    35,
    Math.min(98, Math.round(100 - Math.abs(airHum - 65) * 1.3))
  );

  const rainProb = weather?.rainProbability ?? 20;
  const weatherScore = weather
    ? Math.max(40, Math.min(96, Math.round(92 - Math.abs(rainProb - 30) * 0.45)))
    : 72;

  const stabilityScore = Math.round(
    (soilScore + tempScore + airHumScore + weatherScore) / 4
  );

  return [
    { metric: 'Tanah', value: soilScore, fullMark: 100 },
    { metric: 'Suhu', value: tempScore, fullMark: 100 },
    { metric: 'Udara', value: airHumScore, fullMark: 100 },
    { metric: 'Cuaca', value: weatherScore, fullMark: 100 },
    { metric: 'Kestabilan', value: stabilityScore, fullMark: 100 },
  ];
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Belum ada data';
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(isoString).getTime()) / 1000)
  );
  if (diffSec < 10) return 'Baru saja';
  if (diffSec < 60) return `${diffSec} dtk lalu`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  return new Date(isoString).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatUpdateAge(isoString, now = Date.now()) {
  if (!isoString) return 'Belum ada data';
  const diffSec = Math.max(
    0,
    Math.floor((now - new Date(isoString).getTime()) / 1000)
  );
  if (diffSec < 60) return `${diffSec} detik lalu`;
  const diffMin = Math.floor(diffSec / 60);
  const remSec = diffSec % 60;
  if (diffMin < 60) {
    return `${diffMin} menit ${remSec} detik lalu`;
  }
  const diffHr = Math.floor(diffMin / 60);
  const remMin = diffMin % 60;
  return `${diffHr} jam ${remMin} menit ${remSec} detik lalu`;
}

export function seedMoistureHistory(currentMoisture) {
  const now = Date.now();
  const offsets = [-6, -5, -4, -3, -2, -1, 0];
  const wave = [-6, -4, -1, 2, -2, 1, 0];
  return offsets.map((minOffset, idx) => {
    const dt = new Date(now + minOffset * 5 * 60 * 1000);
    const val = Math.max(
      5,
      Math.min(98, Math.round(currentMoisture + wave[idx]))
    );
    return {
      time: `${String(dt.getHours()).padStart(2, '0')}:${String(
        dt.getMinutes()
      ).padStart(2, '0')}`,
      moisture: val,
    };
  });
}
