export const DEVICE_ID = 1;
export const THRESHOLD_START = 40; // Pompa nyala otomatis saat kelembapan < 40%
export const THRESHOLD_STOP = 80;  // Pompa mati otomatis saat kelembapan >= 80%

export const ADC_MAX = 4095; // ESP32 12-bit ADC (GPIO 34)

export const HARDWARE_PINS = {
  soilSensor: 'GPIO 34',
  dht22: 'GPIO 27',
  relayPump: 'GPIO 26',
  relayModel: 'SRD-05VDC-SL-C',
};

export const LOCATION_STORAGE_KEY = 'smart_plant_weather_location';
export const THEME_STORAGE_KEY = 'smart_plant_theme';

export const DEFAULT_LOCATION = {
  name: 'Malang',
  admin1: 'East Java',
  country: 'Indonesia',
  latitude: -7.9797,
  longitude: 112.6304,
  source: 'default',
};

export const INITIAL_DEMO_DEVICE = {
  id: DEVICE_ID,
  moisture: 54,
  raw_value: 2180,
  temperature: 26.8,
  humidity: 68,
  pump_on: false,
  auto_mode: true,
  message: 'Mode demo aktif — kondisi tanah ideal.',
  updated_at: new Date().toISOString(),
};
