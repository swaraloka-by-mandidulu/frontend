import { useEffect, useMemo, useState } from "react";
import { audioEngine } from "./audio/synth";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { FilterPanel } from "./components/FilterPanel";
import { Icon } from "./components/Icon";
import { PlayerBar } from "./components/PlayerBar";
import { SampleCard } from "./components/SampleCard";
import { samples } from "./data/samples";
import type { Family, Sample, SortOption } from "./types";

function popularity(sample: Sample) {
  return Number.parseFloat(sample.plays.replace(",", ".")) || 0;
}

export default function App() {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<Family | "Semua">("Semua");
  const [genre, setGenre] = useState("Semua genre");
  const [keyName, setKeyName] = useState("Semua nada");
  const [bpmMax, setBpmMax] = useState(140);
  const [sort, setSort] = useState<SortOption>("populer");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);

  const playingSample = samples.find((sample) => sample.id === playingId) ?? null;

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    const result = samples.filter((sample) => {
      const haystack = [
        sample.title,
        sample.instrument,
        sample.family,
        sample.genre,
        sample.region,
        ...sample.tags,
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!search || haystack.includes(search)) &&
        (family === "Semua" || sample.family === family) &&
        (genre === "Semua genre" || sample.genre === genre) &&
        (keyName === "Semua nada" || sample.key === keyName) &&
        sample.bpm <= bpmMax
      );
    });

    return [...result].sort((a, b) => {
      switch (sort) {
        case "terbaru":
          return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
        case "bpm-asc":
          return a.bpm - b.bpm;
        case "bpm-desc":
          return b.bpm - a.bpm;
        default:
          return popularity(b) - popularity(a);
      }
    });
  }, [query, family, genre, keyName, bpmMax, sort]);

  const featured = samples.filter((sample) => sample.featured).slice(0, 4);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  function startSample(sample: Sample, offset = 0) {
    audioEngine.play(
      sample,
      {
        onProgress: (elapsed, total) => {
          setProgress(elapsed);
          setDuration(total);
        },
        onEnded: () => {
          setPlayingId(null);
          setPaused(false);
          setProgress(0);
          setDuration(0);
        },
      },
      offset,
    );
    setPlayingId(sample.id);
    setPaused(false);
    setProgress(offset);
  }

  function toggleSample(sample: Sample) {
    if (playingId === sample.id) {
      if (paused) {
        audioEngine.resume();
        setPaused(false);
      } else {
        audioEngine.pause();
        setPaused(true);
      }
      return;
    }
    startSample(sample);
  }

  function stopPlayback() {
    audioEngine.stop();
    setPlayingId(null);
    setPaused(false);
    setProgress(0);
    setDuration(0);
  }

  function skip(step: number) {
    if (!playingSample) return;
    const list = filtered.some((sample) => sample.id === playingSample.id) ? filtered : samples;
    const index = list.findIndex((sample) => sample.id === playingSample.id);
    const next = list[(index + step + list.length) % list.length];
    startSample(next);
  }

  function resetFilters() {
    setQuery("");
    setFamily("Semua");
    setGenre("Semua genre");
    setKeyName("Semua nada");
    setBpmMax(140);
    setSort("populer");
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
      <Header query={query} onQueryChange={setQuery} />
      <Hero />

      <section id="unggulan" className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6 lg:px-10 lg:pt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Pilihan editor</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Mulai dari yang terbaik</h2>
            <p className="mt-1.5 text-sm text-muted">Sample yang paling sering dipakai komunitas.</p>
          </div>
          <a
            href="#katalog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber transition hover:gap-2.5"
          >
            Lihat semua sample
            <Icon name="arrow-right" className="h-4 w-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((sample) => (
            <SampleCard
              key={sample.id}
              sample={sample}
              isPlaying={playingId === sample.id}
              isPaused={paused}
              progress={playingId === sample.id ? progress : 0}
              onToggle={toggleSample}
            />
          ))}
        </div>
      </section>

      <main id="katalog" className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Perpustakaan sample</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Jelajahi katalog</h2>
            <p className="mt-1.5 text-sm text-muted">
              Saring berdasarkan instrumen, genre, nada, dan tempo. Klik play untuk preview.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3.5 text-xs font-semibold lg:hidden"
            >
              <Icon name="sliders" className="h-4 w-4 text-amber" />
              Filter
            </button>
            <div className="relative">
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                aria-label="Urutkan sample"
                className="h-10 appearance-none rounded-xl border border-line bg-surface-2 pl-3.5 pr-9 text-xs font-semibold outline-none focus:border-amber/60"
              >
                <option value="populer">Paling populer</option>
                <option value="terbaru">Terbaru</option>
                <option value="bpm-asc">Tempo terendah</option>
                <option value="bpm-desc">Tempo tertinggi</option>
              </select>
              <Icon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          <FilterPanel
            family={family}
            onFamilyChange={setFamily}
            genre={genre}
            onGenreChange={setGenre}
            keyName={keyName}
            onKeyChange={setKeyName}
            bpmMax={bpmMax}
            onBpmMaxChange={setBpmMax}
            resultCount={filtered.length}
            onReset={resetFilters}
            onQuickSearch={setQuery}
            mobileOpen={mobileFiltersOpen}
            onCloseMobile={() => setMobileFiltersOpen(false)}
          />

          <div className="min-w-0 flex-1">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filtered.map((sample) => (
                  <SampleCard
                    key={sample.id}
                    sample={sample}
                    isPlaying={playingId === sample.id}
                    isPaused={paused}
                    progress={playingId === sample.id ? progress : 0}
                    onToggle={toggleSample}
                  />
                ))}
              </div>
            ) : (
              <div className="surface-card grid min-h-72 place-items-center rounded-2xl text-center">
                <div>
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-line text-amber">
                    <Icon name="search" className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold">Sample tidak ditemukan</h3>
                  <p className="mt-1 text-sm text-muted">Coba ubah kata kunci atau longgarkan filter kamu.</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 rounded-xl bg-amber px-4 py-2 text-xs font-bold text-ink"
                  >
                    Reset filter
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <section id="tentang" className="mx-auto max-w-[1440px] px-4 pt-20 sm:px-6 lg:px-10 lg:pt-28">
        <div className="surface-card overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">Tentang prototype</p>
              <h2 className="mt-3 max-w-xl text-2xl font-extrabold tracking-tight sm:text-3xl">
                Melestarikan suara daerah, satu sample demi satu.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                Nusantara Samples adalah konsep perpustakaan sample untuk produser musik yang ingin
                memasukkan warna alat musik tradisional Indonesia ke dalam karya mereka. Versi ini
                berfokus pada pengalaman menjelajah dan preview — seluruh audio demo dihasilkan secara
                real-time di browser menggunakan Web Audio API.
              </p>
            </div>
            <div className="space-y-3">
              {[
                ["Preview instan", "Tekan play untuk mendengar karakter tiap instrumen tanpa mengunduh file."],
                ["Filter musikal", "Cari berdasarkan jenis instrumen, genre, nada dasar, dan tempo."],
                ["Siap dikembangkan", "Struktur data dan audio mudah diganti dengan sample asli berlisensi."],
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
          <p>© 2026 Nusantara Samples — prototype konsep, bukan layanan komersial.</p>
          <p className="flex items-center gap-1.5">
            Dibuat untuk musik Indonesia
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
        onTogglePlay={() => playingSample && toggleSample(playingSample)}
        onStop={stopPlayback}
        onSeek={(seconds) => playingSample && startSample(playingSample, seconds)}
        onNext={() => skip(1)}
        onPrev={() => skip(-1)}
        onVolumeChange={setVolume}
      />
    </div>
  );
}
