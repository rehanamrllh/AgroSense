import { DEVICE_ID, INITIAL_DEMO_DEVICE } from '../lib/constants';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

/**
 * Normalisasi baris dari tabel `device_state` agar kompatibel
 * meskipun kolom `temperature` atau `humidity` belum ditambahkan di Supabase.
 */
export function normalizeDeviceState(row = {}) {
  const moisture = Number.isFinite(Number(row.moisture))
    ? Math.max(0, Math.min(100, Number(row.moisture)))
    : INITIAL_DEMO_DEVICE.moisture;

  const rawValue = Number.isFinite(Number(row.raw_value))
    ? Math.max(0, Math.min(4095, Math.round(Number(row.raw_value))))
    : Math.round(4095 - (moisture / 100) * 2900);

  const hasTemp =
    row.temperature !== undefined &&
    row.temperature !== null &&
    Number.isFinite(Number(row.temperature));

  const hasHumidity =
    row.humidity !== undefined &&
    row.humidity !== null &&
    Number.isFinite(Number(row.humidity));

  return {
    id: row.id ?? DEVICE_ID,
    moisture,
    raw_value: rawValue,
    temperature: hasTemp ? Number(row.temperature) : null,
    humidity: hasHumidity ? Number(row.humidity) : null,
    pump_on: Boolean(row.pump_on),
    auto_mode: row.auto_mode !== undefined ? Boolean(row.auto_mode) : true,
    message: row.message || '',
    updated_at: row.updated_at || new Date().toISOString(),
  };
}

export async function fetchDeviceState() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: normalizeDeviceState(INITIAL_DEMO_DEVICE),
      source: 'demo',
      error: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('device_state')
      .select('*')
      .eq('id', DEVICE_ID)
      .single();

    if (error) throw error;

    return {
      data: normalizeDeviceState(data),
      source: 'supabase',
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      source: 'supabase',
      error: err?.message || 'Gagal mengambil data dari Supabase.',
    };
  }
}

export async function updateDeviceControl(patch) {
  const payload = {
    ...patch,
    updated_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured || !supabase) {
    return {
      data: payload,
      source: 'demo',
      error: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('device_state')
      .update(payload)
      .eq('id', DEVICE_ID)
      .select('*')
      .single();

    if (error) throw error;

    return {
      data: normalizeDeviceState(data),
      source: 'supabase',
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      source: 'supabase',
      error: err?.message || 'Gagal memperbarui status perangkat.',
    };
  }
}

export function subscribeDeviceState(onUpdate, onStatusChange) {
  if (!isSupabaseConfigured || !supabase) {
    onStatusChange?.('demo');
    return () => {};
  }

  const channel = supabase
    .channel(`device-state-${DEVICE_ID}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'device_state',
        filter: `id=eq.${DEVICE_ID}`,
      },
      (payload) => {
        if (payload.new) {
          onUpdate(normalizeDeviceState(payload.new));
        }
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        onStatusChange?.('connected');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onStatusChange?.('error');
      }
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
