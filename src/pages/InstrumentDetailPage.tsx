import { Link, useParams } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Icon } from "../components/Icon";
import { getInstrument, instruments } from "../data/instruments";

export function InstrumentDetailPage() {
  const { instrumentId } = useParams();
  const instrument = getInstrument(instrumentId);

  if (!instrument) {
    return (
      <main className="mx-auto grid min-h-[60vh] max-w-[1440px] place-items-center px-4 text-center">
        <div>
          <h1 className="text-2xl font-extrabold">Instrumen tidak ditemukan</h1>
          <p className="mt-2 text-sm text-muted">Coba pilih instrumen dari daftar yang tersedia.</p>
          <Link
            to="/instrumen"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-amber px-4 text-xs font-bold text-ink"
          >
            Kembali ke daftar
            <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        </div>
      </main>
    );
  }

  const related = instruments.filter((item) => item.id !== instrument.id).slice(0, 4);

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <nav className="flex items-center gap-2 text-[11px] text-muted">
        <Link to="/" className="transition hover:text-amber">
          Beranda
        </Link>
        <span>/</span>
        <Link to="/instrumen" className="transition hover:text-amber">
          Instrumen
        </Link>
        <span>/</span>
        <span className="text-cream/80">{instrument.label}</span>
      </nav>

      <section className="surface-card rise mt-6 overflow-hidden rounded-3xl">
        <div
          className="h-2 w-full"
          style={{ background: `linear-gradient(90deg, ${instrument.accent}, transparent)` }}
        />
        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center gap-4">
              <span
                className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-sm font-extrabold text-[#111318]"
                style={{ backgroundColor: instrument.accent }}
              >
                {instrument.initials}
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber">
                  {instrument.category}
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {instrument.label}
                </h1>
              </div>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-muted">{instrument.description}</p>
            <p className="mt-4 text-sm leading-relaxed text-muted">{instrument.detail}</p>

            <div className="mt-6 flex flex-wrap gap-2">
              {instrument.character.map((item) => (
                <span key={item} className="rounded-full border border-amber/30 bg-amber/5 px-3 py-1 text-[11px] font-semibold text-amber">
                  {item}
                </span>
              ))}
            </div>

            <Link
              to={`/katalog?instrument=${instrument.id}`}
              className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-amber px-5 text-sm font-bold text-ink transition hover:bg-amber-soft"
            >
              Cari sample {instrument.label}
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </div>

          <aside className="space-y-3">
            <div className="rounded-2xl border border-line bg-surface-2/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Asal daerah</p>
              <p className="mt-2 text-lg font-bold">{instrument.origin}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface-2/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Klasifikasi</p>
              <p className="mt-2 text-lg font-bold">{instrument.category}</p>
            </div>
            <div className="rounded-2xl border border-amber/25 bg-amber/5 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber">Instrumen lain</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={`/instrumen/${item.id}`}
                    className="rounded-full border border-line px-3 py-1 text-[11px] text-muted transition hover:border-amber/40 hover:text-amber"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <Footer />
    </main>
  );
}
