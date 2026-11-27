import { useEffect, useMemo, useState } from "react";
import { getInstrumentSamples, SamplesApiError } from "./api/samples";
import { audioPlayer } from "./audio/player";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Icon } from "./components/Icon";
import { InstrumentPicker } from "./components/InstrumentPicker";
import { PlayerBar } from "./components/PlayerBar";
import { SampleCard } from "./components/SampleCard";
import { instrumentLabel } from "./data/instruments";
import type { InstrumentId, SampleSearchResult, SoundSample } from "./types";

const PAGE_SIZE = 12;

interface RequestState {
  instrument: InstrumentId;
  page: number;
  token: number;
}

export default function App() {
  const [request, setRequest] = useState<RequestState>({
    instrument: "angklung",
    page: 1,
    token: 0,
  });
  const [result, setResult] = useState<SampleSearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<SamplesApiError | null>(null);
  const [search, setSearch] = useState("");

  const [playingId, setPlayingId] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [playbackNotice, setPlaybackNotice] = useState<string | null>(null);

  const playingSample = result?.data.results.find((sample) => sample.id === playingId) ?? null;

  const visibleResults = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term || !result) return result?.data.results ?? [];
    return result.data.results.filter((sample) =>
      [sample.name, ...sample.tags].join(" ").toLowerCase().includes(term),
    );
  }, [result, search]);

  const totalPages = result ? Math.max(1, Math.ceil(result.data.count / PAGE_SIZE)) : 1;

  function stopPlayback() {
    audioPlayer.stop();
    setPlayingId(null);
    setPaused(false);
    setProgress(0);
    setDuration(0);
    setPlaybackNotice(null);
  }

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(null);

    getInstrumentSamples(request.instrument, request.page, PAGE_SIZE, controller.signal)
      .then((next) => {
        if (!active) return;
        stopPlayback();
        setResult(next);
      })
      .catch((caught: unknown) => {
        if (!active || controller.signal.aborted) return;
        stopPlayback();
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
  }, [request]);

  useEffect(() => {
    audioPlayer.setVolume(volume);
  }, [volume]);

  async function startSample(sample: SoundSample) {
    setPlaybackNotice(null);
    try {
      await audioPlayer.play(sample, {
        onProgress: (current, total) => {
          setProgress(current);
          if (total > 0) setDuration(total);
        },
        onDuration: (total) => setDuration(total),
        onEnded: () => {
          setPlayingId(null);
          setPaused(false);
          setProgress(0);
          setDuration(0);
        },
        onError: (message) => {
          setPlaybackNotice(message);
          setPlayingId(null);
          setPaused(false);
          setProgress(0);
          setDuration(0);
        },
      });
      setPlayingId(sample.id);
      setPaused(false);
      setProgress(0);
      setDuration(sample.duration);
    } catch (caught) {
      if ((caught as DOMException)?.name === "AbortError") return;
      setPlaybackNotice("Preview tidak dapat diputar.");
      setPlayingId(null);
    }
  }

  function toggleSample(sample: SoundSample) {
    if (playingId === sample.id) {
      if (paused) {
        audioPlayer.resume();
        setPaused(false);
      } else {
        audioPlayer.pause();
        setPaused(true);
      }
      return;
    }
    void startSample(sample);
  }

  function skip(step: number) {
    const list = result?.data.results ?? [];
    if (list.length === 0) return;
    const index = list.findIndex((sample) => sample.id === playingId);
    const next = list[(index + step + list.length) % list.length];
    void startSample(next);
  }

  function selectInstrument(instrument: InstrumentId) {
    stopPlayback();
    setSearch("");
    setRequest((previous) => ({ instrument, page: 1, token: previous.token + 1 }));
  }

  function goToPage(page: number) {
    const target = Math.min(Math.max(page, 1), totalPages);
    if (target === request.page) return;
    stopPlayback();
    setRequest((previous) => ({ ...previous, page: target, token: previous.token + 1 }));
  }

  function retry() {
    setRequest((previous) => ({ ...previous, token: previous.token + 1 }));
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (event.code === "Space" && playingSample) {
        event.preventDefault();
        toggleSample(playingSample);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="min-h-screen pb-28">
      <Header query={search} onQueryChange={setSearch} />
      <Hero />
      <InstrumentPicker
        selected={request.instrument}
        onSelect={selectInstrument}
        busy={loading}
      />

      <main id="katalog" className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Hasil pencarian</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Sample {instrumentLabel(request.instrument)}
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Pencarian dijalankan oleh backend dengan filter <code className="text-amber">tag:indonesia</code>.
              Klik play untuk mendengarkan cuplikan audio tiap sample.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface px-4 py-2 text-xs text-muted">
            {loading ? "Memuat..." : `${result?.data.count ?? 0} sample ditemukan`}
            {result && result.data.count > 0 && (
              <span className="ml-2 text-cream/70">
                · halaman {request.page}/{totalPages}
              </span>
            )}
          </div>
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
              <h3 className="mt-4 text-base font-bold">Sample belum bisa dimuat</h3>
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
              <h3 className="mt-4 text-base font-bold">
                {result.data.results.length === 0
                  ? "Belum ada sample untuk instrumen ini"
                  : "Tidak ada kecocokan di halaman ini"}
              </h3>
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
                isPlaying={playingId === sample.id}
                isPaused={paused}
                progress={playingId === sample.id ? progress : 0}
                duration={playingId === sample.id ? duration : sample.duration}
                onToggle={toggleSample}
              />
            ))}
          </div>
        )}

        {!loading && !error && result && result.data.count > PAGE_SIZE && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => goToPage(request.page - 1)}
              disabled={request.page <= 1}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-xs font-semibold transition hover:border-amber/50 disabled:opacity-40"
            >
              <Icon name="skip-back" className="h-3.5 w-3.5" />
              Sebelumnya
            </button>
            <span className="text-xs text-muted">
              {request.page} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => goToPage(request.page + 1)}
              disabled={request.page >= totalPages}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-xs font-semibold transition hover:border-amber/50 disabled:opacity-40"
            >
              Berikutnya
              <Icon name="skip-forward" className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </main>

      <section id="tentang" className="mx-auto max-w-[1440px] px-4 pt-20 sm:px-6 lg:px-10 lg:pt-28">
        <div className="surface-card overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Tentang Swaraloka</p>
              <h2 className="mt-3 max-w-xl text-2xl font-extrabold tracking-tight sm:text-3xl">
                Arsip suara nusantara, satu pencarian setiap instrumen.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                Swaraloka mengirimkan ID instrumen ke backend, yang mencari arsip sample
                dengan filter Indonesia. Kunci akses tetap di server; browser hanya menerima
                daftar sample dan tautan cuplikan audio. Setiap sample menampilkan nama kreator,
                lisensi, dan tautan ke sumber aslinya.
              </p>
            </div>
            <div className="space-y-3">
              {[
                ["Satu instrumen, satu request", "Frontend hanya mengirim instrument, page, dan page_size."],
                ["Preview, bukan unduhan", "Audio diputar dari previews MP3, bukan dari download."],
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

        <footer className="flex flex-wrap items-center justify-between gap-3 py-8 text-[11px] text-muted">
          <p>© 2026 Swaraloka — frontend prototype mengikuti API_CONTRACT.md.</p>
          <p className="flex items-center gap-1.5">
            Sample oleh komunitas kreator audio
            <span className="text-amber">✦</span>
          </p>
        </footer>
      </section>

      <PlayerBar
        sample={playingSample}
        isPaused={paused}
        progress={progress}
        duration={duration}
        volume={volume}
        notice={playbackNotice}
        onTogglePlay={() => playingSample && toggleSample(playingSample)}
        onStop={stopPlayback}
        onSeek={(seconds) => audioPlayer.seek(seconds)}
        onNext={() => skip(1)}
        onPrev={() => skip(-1)}
        onVolumeChange={setVolume}
      />
    </div>
  );
}
