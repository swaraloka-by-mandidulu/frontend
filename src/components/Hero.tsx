import { Icon } from "./Icon";
import { Waveform } from "./Waveform";

const highlights = [
  { value: "20+", label: "sample siap pakai" },
  { value: "15", label: "instrumen tradisional" },
  { value: "8", label: "daerah asal" },
];

const floatingChips: {
  label: string;
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  delay: string;
}[] = [
  { label: "Bonang Barung", top: "14%", left: "2%", delay: "0s" },
  { label: "Suling Bambu", top: "34%", right: "0%", delay: "0.7s" },
  { label: "Kendang Sunda", bottom: "22%", left: "6%", delay: "1.2s" },
];

export function Hero() {
  return (
    <section id="atas" className="hero-glow relative overflow-hidden border-b border-line/60">
      <div className="grid-texture pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-24">
        <div className="rise">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber/25 bg-amber/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber">
            <Icon name="sparkle" className="h-3.5 w-3.5" />
            Perpustakaan sample tradisional Indonesia
          </div>

          <h1 className="mt-6 max-w-2xl text-balance text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]">
            Suara nusantara,
            <br />
            siap masuk ke{" "}
            <span className="text-amber">studio kamu.</span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
            Jelajahi sample gamelan, angklung, suling, kendang, dan instrumen tradisional lainnya.
            Dengarkan langsung di browser, lalu pakai sebagai fondasi karya kamu.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#katalog"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-amber px-5 text-sm font-bold text-ink transition hover:bg-amber-soft"
            >
              Jelajahi katalog
              <Icon name="arrow-right" className="h-4 w-4" />
            </a>
            <a
              href="#unggulan"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-5 text-sm font-semibold text-cream/90 transition hover:border-amber/50 hover:text-amber"
            >
              Lihat yang unggulan
            </a>
          </div>

          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-5">
            {highlights.map((item) => (
              <div key={item.label}>
                <dt className="text-2xl font-extrabold tracking-tight text-cream">{item.value}</dt>
                <dd className="mt-0.5 text-xs text-muted">{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="absolute -inset-6 rounded-[2.5rem] bg-amber/5 blur-3xl" />
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface/90 p-5 shadow-2xl shadow-black/40 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  Live preview
                </span>
              </div>
              <span className="rounded-md border border-line px-2 py-1 text-[10px] font-medium text-muted">
                Web Audio
              </span>
            </div>

            <div className="relative mt-6 h-40 rounded-2xl border border-line/70 bg-ink/60 px-4 py-5">
              <div className="absolute inset-0 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(240,169,60,0.12),transparent_65%)]" />
              <Waveform seed="hero-nusantara-samples" bars={54} className="relative" color="#f0a93c" active progress={0.62} />
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber text-ink">
                <Icon name="play" className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">Gamelan Full Ensemble</p>
                <p className="text-xs text-muted">Ensemble Gamelan · 92 BPM · A</p>
              </div>
              <div className="flex h-6 items-end gap-[3px]">
                {[0, 1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className="eq-bar w-[3px] rounded-full bg-amber"
                    style={{ height: "100%", animationDelay: `${bar * 0.13}s` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {floatingChips.map((chip) => (
            <div
              key={chip.label}
              className="eq-bar absolute hidden rounded-full border border-line bg-surface-2/95 px-3 py-1.5 text-[10px] font-semibold text-cream/80 shadow-lg sm:block"
              style={{
                top: chip.top,
                left: chip.left,
                right: chip.right,
                bottom: chip.bottom,
                animationDelay: chip.delay,
                animationDuration: "3s",
              }}
            >
              {chip.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
