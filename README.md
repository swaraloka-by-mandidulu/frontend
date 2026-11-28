# Swaraloka (Frontend Prototype)

Frontend Swaraloka mengikuti `API_CONTRACT.md`: pengguna memilih instrumen, frontend meminta
sample ke backend `be-Sounner`, lalu memutar cuplikan audio dan menampilkan atribusi.

## Menjalankan 

```bash
cp .env.example .env   # sesuaikan VITE_API_BASE_URL jika backend di origin lain
npm install
npm run dev
```

Buka `http://localhost:5173`.

Nilai `VITE_API_BASE_URL` di `.env` adalah `http://127.0.0.1:8000` (fallback kode juga memakai
alamat ini). Backend wajib mengizinkan origin frontend lewat CORS — kalau dibuka lewat
`http://127.0.0.1:5173`, origin yang diizinkan juga harus `http://127.0.0.1:5173`.

## Build produksi

```bash
npm run build
npm run preview
```

## Alur sesuai kontrak

- Hanya mengirim `instrument`, `page`, dan `page_size` ke `GET /sounds/search`.
- Tidak memanggil penyedia sample langsung, tidak mengirim `key`, `query`, `filter`, `tag`, atau `descriptor`.
- Membaca header penanda hasil diperluas dan menampilkan catatan saat hasil dilebarkan.
- Memutar `previews["preview-hq-mp3"]` dengan fallback `preview-lq-mp3`.
- Menampilkan `name`, `username`, `license`, dan tautan `url` untuk setiap sample.
- Pagination memakai `page`, bukan tautan lanjutan dari penyedia sample.
- Error ditampilkan sebagai pesan aman; detail backend tidak dicekup mentah ke UI.
- Toggle terang/gelap tersimpan di `localStorage` (`swaraloka-theme`) dengan transisi halus.
- Katalog berada di halaman tersendiri (`/katalog`), dengan halaman instrumen di `/instrumen`
  dan detail tiap alat di `/instrumen/:id`.
- Tombol unduh menyimpan **cuplikan MP3** yang diputar, bukan endpoint `download` asli
  yang dilarang kontrak.

## Struktur

- `src/api/samples.ts` — satu-satunya client untuk `/sounds/search` + pemetaan error.
- `src/data/instruments.ts` — label UI untuk 11 ID instrumen kanonik dari kontrak.
- `src/audio/player.ts` — pemutar `HTMLAudioElement` untuk URL `previews`.
- `src/components/` — header, hero, pemilih instrumen, kartu sample, dan player bar.
- `src/App.tsx` — state request/playback dan komposisi halaman.

## Catatan backend

Sesuai catatan di `API_CONTRACT.md`, backend harus memetakan `instrument` ke query penyedia sample,
menambahkan `tag:indonesia` sebagai default, melakukan retry tanpa filter saat `count: 0`,
mengirim header penanda hasil diperluas, dan mengaktifkan CORS. Frontend tidak dapat
menggantikan tanggung jawab tersebut.
