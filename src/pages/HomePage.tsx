import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Hero } from "../components/Hero";
import { Icon } from "../components/Icon";
import { instruments } from "../data/instruments";

export function HomePage() {
  return (
    <>
      <Hero />

      <section id="instrumen" className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6 lg:px-10 lg:pt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Kenali alatnya</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Setiap instrumen punya cerita
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-muted">
              Pelajari asal-usul, karakter suara, dan cara memainkannya sebelum mencari sample-nya.
            </p>
          </div>
          <Link
            to="/instrumen"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber transition hover:gap-2.5"
          >
            Semua instrumen
            <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {instruments.slice(0, 6).map((instrument, index) => (
            <Link
              key={instrument.id}
              to={`/instrumen/${instrument.id}`}
              className="surface-card rise group rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-amber/40"
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[11px] font-extrabold text-[#111318]"
                  style={{ backgroundColor: instrument.accent }}
                >
                  {instrument.initials}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold">{instrument.label}</h3>
                  <p className="text-[11px] text-muted">
                    {instrument.category} · {instrument.origin}
                  </p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">
                {instrument.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber transition group-hover:gap-2.5">
                Baca penjelasan
                <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="tentang" className="mx-auto max-w-[1440px] px-4 pt-20 sm:px-6 lg:px-10 lg:pt-28">
        <div className="surface-card overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Tentang Swaraloka</p>
              <h2 className="mt-3 max-w-xl text-2xl font-extrabold tracking-tight sm:text-3xl">
                Arsip suara nusantara, satu pencarian setiap instrumen.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                Swaraloka mengirimkan ID instrumen ke backend, yang mencari arsip sample dengan
                filter Indonesia. Kunci akses tetap di server; browser hanya menerima daftar sample
                dan tautan cuplikan audio. Setiap sample menampilkan nama kreator, lisensi, dan
                tautan ke sumber aslinya.
              </p>
              <Link
                to="/katalog"
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-amber px-4 text-xs font-bold text-ink transition hover:bg-amber-soft"
              >
                Mulai cari sample
                <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
            </div>
            <div className="space-y-3">
              {[
                ["Satu instrumen, satu request", "Frontend hanya mengirim instrument, page, dan page_size."],
                ["Preview, bukan unduhan asli", "Audio diputar dan diunduh dari tautan cuplikan."],
                ["Pagination via page", "Halaman berikutnya memakai page, bukan tautan lanjutan dari penyedia sample."],
              ].map(([title, description], index) => (
                <div key={title} className="flex gap-3 rounded-xl border border-line/70 bg-surface-2/50 p-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber/15 text-xs font-bold text-amber">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-xs font-bold">{title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
