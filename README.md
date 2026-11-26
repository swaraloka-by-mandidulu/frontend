# Nusantara Samples (Prototype)

Prototype frontend perpustakaan sample alat musik tradisional Indonesia, terinspirasi Splice.
Fokus versi ini: katalog dengan pencarian/filter dan audio preview yang disintesis langsung
di browser (Web Audio API), jadi tidak perlu file audio untuk mencoba.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Build produksi

```bash
npm run build
npm run preview
```

## Struktur

- `src/data/samples.ts` — katalog contoh (20 sample, 15 instrumen, 8 daerah).
- `src/audio/synth.ts` — mesin preview: menyintesiskan tiap instrumen (bonang, suling, kendang, dll.).
- `src/components/` — header, hero, filter, kartu sample, dan player bar.
- `src/App.tsx` — state pencarian/filter/playback dan komposisi halaman.

## Catatan

Semua audio adalah **demo sintesis**, bukan rekaman asli. Untuk produksi, ganti `audioEngine`
dengan pemutar file audio berlisensi dan tambahkan backend untuk upload, akun, dan unduhan.
