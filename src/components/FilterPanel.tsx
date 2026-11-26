import { families, genres, keys } from "../data/samples";
import type { Family } from "../types";
import { Icon } from "./Icon";

interface FilterPanelProps {
  family: Family | "Semua";
  onFamilyChange: (value: Family | "Semua") => void;
  genre: string;
  onGenreChange: (value: string) => void;
  keyName: string;
  onKeyChange: (value: string) => void;
  bpmMax: number;
  onBpmMaxChange: (value: number) => void;
  resultCount: number;
  onReset: () => void;
  onQuickSearch: (value: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const quickSearches = ["gamelan", "angklung", "kendang", "suling", "loop"];

export function FilterPanel({
  family,
  onFamilyChange,
  genre,
  onGenreChange,
  keyName,
  onKeyChange,
  bpmMax,
  onBpmMaxChange,
  resultCount,
  onReset,
  onQuickSearch,
  mobileOpen,
  onCloseMobile,
}: FilterPanelProps) {
  const content = (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="sliders" className="h-4 w-4 text-amber" />
          <h2 className="text-sm font-bold">Filter</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted transition hover:text-amber"
        >
          <Icon name="reset" className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Jenis instrumen</p>
        <div className="flex flex-wrap gap-2">
          {(["Semua", ...families] as const).map((item) => {
            const selected = family === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onFamilyChange(item)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? "border-amber bg-amber/15 text-amber"
                    : "border-line bg-surface text-muted hover:border-amber/40 hover:text-cream"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Karakter suara</p>

        <label className="block">
          <span className="mb-1.5 block text-xs text-cream/80">Genre</span>
          <div className="relative">
            <select
              value={genre}
              onChange={(event) => onGenreChange(event.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-line bg-surface-2 px-3 pr-8 text-xs text-cream outline-none transition focus:border-amber/60"
            >
              <option value="Semua genre">Semua genre</option>
              {genres.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <Icon
              name="chevron-down"
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
          </div>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs text-cream/80">Nada dasar</span>
          <div className="relative">
            <select
              value={keyName}
              onChange={(event) => onKeyChange(event.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-line bg-surface-2 px-3 pr-8 text-xs text-cream outline-none transition focus:border-amber/60"
            >
              <option value="Semua nada">Semua nada</option>
              {keys.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <Icon
              name="chevron-down"
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
          </div>
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-cream/80">Tempo maksimal</span>
            <span className="font-bold text-amber">{bpmMax} BPM</span>
          </div>
          <input
            type="range"
            min={60}
            max={140}
            step={2}
            value={bpmMax}
            onChange={(event) => onBpmMaxChange(Number(event.target.value))}
            aria-label="Tempo maksimal"
            className="range-input w-full"
          />
          <div className="mt-1 flex justify-between text-[10px] text-muted">
            <span>60</span>
            <span>140</span>
          </div>
        </div>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Pencarian cepat</p>
        <div className="flex flex-wrap gap-2">
          {quickSearches.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onQuickSearch(item)}
              className="rounded-full border border-line px-3 py-1 text-[11px] text-muted transition hover:border-amber/40 hover:text-amber"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-amber/20 bg-amber/5 p-3.5">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-amber">
          <Icon name="headphones" className="h-3.5 w-3.5" />
          Mode prototype
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
          Audio sample disintesis langsung di browser. Klik play untuk mendengarkan versi demo tiap instrumen.
        </p>
      </div>

      <p className="text-[11px] text-muted">
        Menampilkan <span className="font-bold text-cream">{resultCount}</span> sample
      </p>
    </div>
  );

  return (
    <>
      <aside className="sticky top-24 hidden h-fit w-60 shrink-0 lg:block">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup filter"
            onClick={onCloseMobile}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 w-[19rem] max-w-[85vw] overflow-y-auto border-r border-line bg-surface p-5">
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Tutup filter"
                className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
