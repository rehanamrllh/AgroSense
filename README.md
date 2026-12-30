# AgroSense — Smart Plant Watering Dashboard

Dashboard IoT pemantauan dan kontrol sistem penyiraman tanaman otomatis berbasis **ESP32**, **Supabase**, dan **Open-Meteo Weather & Geocoding API** dengan estetika *dark glassmorphism*.

## Fitur Utama

- **Pemantauan Sensor Real-Time:** Kelembapan tanah (`0–100%`), nilai ADC mentah (`raw_value`, GPIO 34), kondisi tanah (`Dry`, `Moist`, `Wet`), suhu lingkungan (`°C`), dan kelembapan udara relatif (`%`, DHT22 GPIO 27).
- **Kontrol Pompa & Mode Operasi:** Toggle `AUTO`/`MANUAL` dan tombol `PUMP ON`/`PUMP OFF` (relay `SRD-05VDC-SL-C` GPIO 26). Tombol pompa selalu responsif dan otomatis beralih ke `MANUAL` bila ditekan saat mode `AUTO`.
- **Cuaca Setempat Dinamis:**
  - Lokasi default: **Malang, East Java, Indonesia** (`-7.9797, 112.6304`).
  - Deteksi otomatis via Browser Geolocation API (`navigator.geolocation`).
  - Pencarian kota menggunakan **Open-Meteo Geocoding API** atau input koordinat manual (`lat`/`lon`).
  - Disimpan otomatis di `localStorage` (`smart_plant_weather_location`).
  - Grafik perubahan dari waktu ke waktu (*change over time*) dan rekomendasi penyiraman otomatis.
- **Mode Demo Otomatis:** Jika `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` belum diisi, dashboard otomatis berjalan dalam mode simulasi.

## Instalasi & Menjalankan Lokal

```bash
npm install
cp .env.example .env
# Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env
npm run dev
```

## Build Produksi (Netlify)

```bash
npm run build
```

Di dashboard Netlify:
1. Hubungkan repository ini (build command: `npm run build`, publish directory: `dist`).
2. Masuk ke **Site configuration → Environment variables**.
3. Tambahkan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Trigger **Deploy site**.

## Pembaruan SQL Supabase (Opsional untuk DHT22)

```sql
ALTER TABLE device_state
ADD COLUMN IF NOT EXISTS temperature double precision,
ADD COLUMN IF NOT EXISTS humidity double precision;
```
