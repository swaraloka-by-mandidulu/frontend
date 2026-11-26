import type { Sample } from "../types";
import { Icon } from "./Icon";
import { Waveform } from "./Waveform";

interface SampleCardProps {
  sample: Sample;
  isPlaying: boolean;
  isPaused: boolean;
  progress: number;
  onToggle: (sample: Sample) => void;
}

export function SampleCard({ sample, isPlaying, isPaused, progress, onToggle }: SampleCardProps) {
  return (
    <article className="surface-card group flex flex-col overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:border-amber/40">
      <div
        className="relative h-28 overflow-hidden border-b border-line/60"
        style={{ background: `radial-gradient(ellipse at 50% 130%, ${sample.accent}2e, transparent 72%)` }}
      >
        <div className="grid-texture absolute inset-0 opacity-40" />
        <div className="absolute inset-x-0 bottom-0 h-[68px] px-4">
          <Waveform
            seed={sample.id}
            bars={42}
            color={sample.accent}
            active={isPlaying}
            progress={progress}
          />
        </div>

        <span className="absolute left-3 top-3 rounded-md border border-line bg-ink/70 px-2 py-1 text-[10px] font-semibold text-cream/80 backdrop-blur">
          {sample.genre}
        </span>
        {sample.isNew && (
          <span className="absolute right-3 top-3 rounded-md bg-amber px-2 py-1 text-[10px] font-extrabold text-ink">
            BARU
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggle(sample)}
          aria-label={`${isPlaying && !isPaused ? "Jeda" : "Putar"} ${sample.title}`}
          className={`absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border transition ${
            isPlaying
              ? "border-amber bg-amber text-ink shadow-[0_0_22px_rgba(240,169,60,0.3)]"
              : "border-cream/30 bg-ink/70 text-cream backdrop-blur group-hover:border-amber group-hover:bg-amber group-hover:text-ink"
          }`}
        >
          <Icon name={isPlaying && !isPaused ? "pause" : "play"} className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-amber">
            {sample.instrument}
          </span>
          <span className="shrink-0 text-[10px] text-muted">{sample.plays} play</span>
        </div>

        <h3 className="mt-1.5 truncate text-sm font-bold text-cream">{sample.title}</h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-[11px] leading-relaxed text-muted">
          {sample.description}
        </p>

        <div className="mt-4 flex items-center gap-3 border-t border-line/60 pt-3 text-[10px] font-medium text-muted">
          <span>{sample.bpm} BPM</span>
          <span className="h-1 w-1 rounded-full bg-line" />
          <span>{sample.key === "-" ? "Perkusi" : `Nada ${sample.key}`}</span>
          <span className="ml-auto font-mono text-cream/70">0:{String(sample.duration).padStart(2, "0")}</span>
        </div>
      </div>
    </article>
  );
}
