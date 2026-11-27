import { instruments } from "../data/instruments";
import type { InstrumentId } from "../types";
import { Icon } from "./Icon";

interface InstrumentPickerProps {
  selected: InstrumentId;
  onSelect: (id: InstrumentId) => void;
  busy?: boolean;
}

export function InstrumentPicker({ selected, onSelect, busy = false }: InstrumentPickerProps) {
  return (
    <section id="instrumen" className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6 lg:px-10 lg:pt-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Langkah 1</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Pilih instrumen</h2>
          <p className="mt-1.5 text-sm text-muted">
            Setiap pilihan meminta satu pencarian baru ke server, dengan filter Indonesia sebagai default.
          </p>
        </div>
        <span className="rounded-lg border border-line px-3 py-1.5 text-[11px] text-muted">
          {instruments.length} instrumen tersedia
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {instruments.map((instrument, index) => {
          const active = instrument.id === selected;
          return (
            <button
              key={instrument.id}
              type="button"
              style={{ animationDelay: `${index * 35}ms` }}
              onClick={() => onSelect(instrument.id)}
              aria-pressed={active}
              disabled={busy}
              className={`rise group flex items-center gap-3 rounded-xl border p-3 text-left transition disabled:cursor-wait ${
                active
                  ? "border-amber bg-amber/10"
                  : "border-line bg-surface hover:border-amber/40 hover:bg-surface-2"
              }`}
            >
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[10px] font-extrabold text-[#111318]"
                style={{ backgroundColor: instrument.accent }}
              >
                {instrument.initials}
              </span>
              <span className="min-w-0 flex-1 truncate text-xs font-bold text-cream">
                {instrument.label}
              </span>
              {active && <Icon name="check" className="h-4 w-4 shrink-0 text-amber" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}
