import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getInstrumentSamples, SamplesApiError } from "../api/samples";
import { Footer } from "../components/Footer";
import { Icon } from "../components/Icon";
import { InstrumentPicker } from "../components/InstrumentPicker";
import { SampleCard } from "../components/SampleCard";
import { getInstrument } from "../data/instruments";
import type { InstrumentId, SampleSearchResult, SoundSample } from "../types";

const PAGE_SIZE = 12;

interface CatalogPageProps {
  search: string;
  onSearchChange: (value: string) => void;
  playingSample: SoundSample | null;
  paused: boolean;
  progress: number;
  duration: number;
  onToggle: (sample: SoundSample) => void;
  onPlaylist: (samples: SoundSample[]) => void;
  onStopPlayback: () => void;
  onNotice: (message: string) => void;
}

export function CatalogPage({
  search,
  onSearchChange,
  playingSample,
  paused,
  progress,
  duration,
  onToggle,
  onPlaylist,
  onStopPlayback,
  onNotice,
}: CatalogPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const instrumentId = getInstrument(searchParams.get("instrument") ?? "")?.id ?? "angklung";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const instrument = getInstrument(instrumentId)!;

  const [result, setResult] = useState<SampleSearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<SamplesApiError | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const totalPages = result ? Math.max(1, Math.ceil(result.data.count / PAGE_SIZE)) : 1;

  const visibleResults = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = result?.data.results ?? [];
    if (!term) return list;
    return list.filter((sample) =>
      [sample.name, ...sample.tags].join(" ").toLowerCase().includes(term),
    );
  }, [result, search]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(null);

    getInstrumentSamples(instrumentId, page, PAGE_SIZE, controller.signal)
      .then((next) => {
        if (active) {
          setResult(next);
          onPlaylist(next.data.results);
        }
      })
      .catch((caught: unknown) => {
        if (!active || controller.signal.aborted) return;
        onStopPlayback();
        setError(
          caught instanceof SamplesApiError
            ? caught
            : new SamplesApiError("Gagal memuat sample.", 0, "unknown", true),
        );
        setResult(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [instrumentId, page, refreshToken]);

  function selectInstrument(id: InstrumentId) {
    onStopPlayback();
    onSearchChange("");
    setRefreshToken((value) => value + 1);
    setSearchParams({ instrument: id, page: "1" });
  }

  function goToPage(target: number) {
    const next = Math.min(Math.max(target, 1), totalPages);
    if (next === page) return;
    onStopPlayback();
    setSearchParams({ instrument: instrumentId, page: String(next) });
  }

  function retry() {
    setRefreshToken((value) => value + 1);
  }

  return (
    <main id="katalog" className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mb-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Katalog sample</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Cari suara instrumen nusantara
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Pilih instrumen, dengarkan cuplikannya, lalu unduh sample yang kamu butuhkan. Pencarian
          dijalankan oleh backend dengan filter <code className="text-amber">tag:indonesia</code>.
        </p>
      </div>

      <InstrumentPicker selected={instrumentId} onSelect={selectInstrument} busy={loading} />

      <section className="mt-10">
        <div className="surface-card mb-6 flex flex-wrap items-center gap-5 rounded-2xl p-5">
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-[#111318]"
            style={{ backgroundColor: instrument.accent }}
          >
            {instrument.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber">
              {instrument.category} · {instrument.origin}
            </p>
            <h2 className="mt-1 text-lg font-extrabold">{instrument.label}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">{instrument.description}</p>
          </div>
          <Link
            to={`/instrumen/${instrument.id}`}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber transition hover:gap-2.5"
          >
            Penjelasan lengkap
            <Icon name="arrow-right" className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              Sample {instrument.label}
            </h3>
            <p className="mt-1 text-xs text-muted">
              {loading ? "Memuat..." : `${result?.data.count ?? 0} sample ditemukan`}
              {result && result.data.count > 0 && (
                <span className="ml-2 text-cream/70">
                  · halaman {page}/{totalPages}
                </span>
              )}
            </p>
          </div>
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[11px] text-muted transition hover:text-amber"
            >
              <Icon name="close" className="h-3.5 w-3.5" />
              Hapus pencarian
            </button>
          )}
        </div>

        {result?.broadened && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-xs text-amber">
            <Icon name="sparkle" className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">
                Broader results — not all samples are tagged Indonesia.
              </p>
              <p className="mt-0.5 text-amber/75">
                Hasil diperluas karena pencarian berfilter tidak menemukan sample.
              </p>
            </div>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: PAGE_SIZE }, (_, index) => (
              <div key={index} className="skeleton h-72 rounded-2xl border border-line" />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="surface-card grid min-h-72 place-items-center rounded-2xl px-6 text-center">
            <div className="max-w-md">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-amber/40 bg-amber/10 text-amber">
                <Icon name="headphones" className="h-5 w-5" />
              </div>
              <h4 className="mt-4 text-base font-bold">Sample belum bisa dimuat</h4>
              <p className="mt-1.5 text-sm text-muted">{error.message}</p>
              {error.retryable && (
                <button
                  type="button"
                  onClick={retry}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber px-4 py-2 text-xs font-bold text-ink"
                >
                  <Icon name="reset" className="h-3.5 w-3.5" />
                  Coba lagi
                </button>
              )}
            </div>
          </div>
        )}

        {!loading && !error && result && visibleResults.length === 0 && (
          <div className="surface-card grid min-h-72 place-items-center rounded-2xl px-6 text-center">
            <div>
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-line text-amber">
                <Icon name="search" className="h-5 w-5" />
              </div>
              <h4 className="mt-4 text-base font-bold">
                {result.data.results.length === 0
                  ? "Belum ada sample untuk instrumen ini"
                  : "Tidak ada kecocokan di halaman ini"}
              </h4>
              <p className="mt-1 text-sm text-muted">
                {result.data.results.length === 0
                  ? "Coba instrumen lain."
                  : "Coba kata kunci lain untuk pencarian lokal."}
              </p>
            </div>
          </div>
        )}

        {!loading && !error && visibleResults.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {visibleResults.map((sample, index) => (
              <SampleCard
                key={sample.id}
                sample={sample}
                index={index}
                isPlaying={playingSample?.id === sample.id}
                isPaused={paused}
                progress={playingSample?.id === sample.id ? progress : 0}
                duration={playingSample?.id === sample.id ? duration : sample.duration}
                onToggle={onToggle}
                onNotice={onNotice}
              />
            ))}
          </div>
        )}

        {!loading && !error && result && result.data.count > PAGE_SIZE && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-xs font-semibold transition hover:border-amber/50 disabled:opacity-40"
            >
              <Icon name="skip-back" className="h-3.5 w-3.5" />
              Sebelumnya
            </button>
            <span className="text-xs text-muted">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page >= totalPages}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-xs font-semibold transition hover:border-amber/50 disabled:opacity-40"
            >
              Berikutnya
              <Icon name="skip-forward" className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
