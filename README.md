# Swaraloka (Frontend Prototype)

Frontend Swaraloka mengikuti `API_CONTRACT.md`: pengguna memilih instrumen, frontend meminta
sample ke backend `be-Sounner`, lalu memutar preview dari Freesound dan menampilkan atribusi.

## Menjalankan

```bash
cp .env.example .env   # sesuaikan VITE_API_BASE_URL jika backend di origin lain
npm install
npm run dev
```

Buka `http://localhost:5173`.

Default `VITE_API_BASE_URL` adalah `http://localhost:8000`. Backend wajib mengizinkan origin
frontend lewat CORS (`http://localhost:5173` untuk Vite).

## Build produksi

```bash
npm run build
npm run preview
```

## Alur sesuai kontrak

- Hanya mengirim `instrument`, `page`, dan `page_size` ke `GET /sounds/search`.
- Tidak memanggil Freesound langsung, tidak mengirim `key`, `query`, `filter`, `tag`, atau `descriptor`.
- Membaca header `X-Freesound-Broadened` dan menampilkan catatan hasil yang diperluas.
- Memutar `previews["preview-hq-mp3"]` dengan fallback `preview-lq-mp3`.
- Menampilkan `name`, `username`, `license`, dan tautan `url` untuk setiap sample.
- Pagination memakai `page`, bukan URL `next`/`previous` dari Freesound.
- Error ditampilkan sebagai pesan aman; detail backend tidak dicekup mentah ke UI.
- Toggle terang/gelap tersimpan di `localStorage` (`swaraloka-theme`) dengan transisi halus.

## Struktur

- `src/api/samples.ts` — satu-satunya client untuk `/sounds/search` + pemetaan error.
- `src/data/instruments.ts` — label UI untuk 11 ID instrumen kanonik dari kontrak.
- `src/audio/player.ts` — pemutar `HTMLAudioElement` untuk URL `previews`.
- `src/components/` — header, hero, pemilih instrumen, kartu sample, dan player bar.
- `src/App.tsx` — state request/playback dan komposisi halaman.

## Catatan backend

Sesuai catatan di `API_CONTRACT.md`, backend harus memetakan `instrument` ke query Freesound,
menambahkan `tag:indonesia` sebagai default, melakukan retry tanpa filter saat `count: 0`,
mengirim header `X-Freesound-Broadened`, dan mengaktifkan CORS. Frontend tidak dapat
menggantikan tanggung jawab tersebut.
