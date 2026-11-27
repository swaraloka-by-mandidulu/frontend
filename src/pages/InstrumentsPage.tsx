import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Icon } from "../components/Icon";
import { instruments } from "../data/instruments";

export function InstrumentsPage() {
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <div className="mb-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Kamus instrumen</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Alat musik tradisional Indonesia
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Sebelas instrumen yang bisa kamu telusuri sample-nya di Swaraloka. Pilih satu untuk
          membaca penjelasan lengkapnya.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {instruments.map((instrument, index) => (
          <Link
            key={instrument.id}
            to={`/instrumen/${instrument.id}`}
            className="surface-card rise group flex flex-col rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-amber/40"
            style={{ animationDelay: `${index * 35}ms` }}
          >
            <div className="flex items-center gap-3">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xs font-extrabold text-[#111318]"
                style={{ backgroundColor: instrument.accent }}
              >
                {instrument.initials}
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold">{instrument.label}</h2>
                <p className="text-[11px] text-muted">
                  {instrument.category} · {instrument.origin}
                </p>
              </div>
            </div>

            <p className="mt-4 flex-1 text-xs leading-relaxed text-muted">{instrument.description}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {instrument.character.map((item) => (
                <span key={item} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-muted">
                  {item}
                </span>
              ))}
            </div>

            <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber transition group-hover:gap-2.5">
              Lihat penjelasan
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>

      <Footer />
    </main>
  );
}
