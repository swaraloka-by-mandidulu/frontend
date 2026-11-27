import { useState } from "react";
import type { SoundSample } from "../types";
import { downloadSamplePreview } from "../utils/download";
import { Icon } from "./Icon";
import { Waveform } from "./Waveform";

interface SampleCardProps {
  sample: SoundSample;
  isPlaying: boolean;
  isPaused: boolean;
  progress: number;
  duration: number;
  index?: number;
  onToggle: (sample: SoundSample) => void;
  onNotice?: (message: string) => void;
}

const accents = ["#f0a93c", "#8bc46c", "#6fc0b0", "#d98b63", "#e8b84b", "#c9a06b"];

function formatTime(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function SampleCard({
  sample,
  isPlaying,
  isPaused,
  progress,
  duration,
  index = 0,
  onToggle,
  onNotice,
}: SampleCardProps) {
  const [downloading, setDownloading] = useState(false);
  const accent = accents[sample.id % accents.length];
  const hasPreview = Boolean(
    sample.previews?.["preview-hq-mp3"] ?? sample.previews?.["preview-lq-mp3"],
  );

  async function handleDownload() {
    setDownloading(true);
    try {
      await downloadSamplePreview(sample);
      onNotice?.("Cuplikan audio sedang diunduh.");
    } catch (error) {
      onNotice?.((error as Error).message || "Gagal mengunduh cuplikan audio.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <article
      className="surface-card rise group flex flex-col overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:border-amber/40"
      style={{ animationDelay: `${Math.min(index, 11) * 45}ms` }}
    >
      <div
        className="relative h-28 overflow-hidden border-b border-line/60"
        style={{ background: `radial-gradient(ellipse at 50% 130%, ${accent}2e, transparent 72%)` }}
      >
        <div className="grid-texture absolute inset-0 opacity-40" />
        <div className="absolute inset-x-0 bottom-0 h-[68px] px-4">
          <Waveform
            seed={`sample-${sample.id}`}
            bars={42}
            color={accent}
            active={isPlaying}
            progress={duration > 0 ? progress / duration : 0}
          />
        </div>

        <span className="absolute left-3 top-3 rounded-md border border-line bg-ink/70 px-2 py-1 text-[10px] font-semibold text-cream/80 backdrop-blur">
          {formatTime(sample.duration)}
        </span>
        <span className="absolute right-3 top-3 rounded-md border border-line bg-ink/70 px-2 py-1 text-[10px] font-medium text-muted backdrop-blur">
          Cuplikan
        </span>

        <button
          type="button"
          onClick={() => onToggle(sample)}
          disabled={!hasPreview}
          title={hasPreview ? undefined : "Preview audio tidak tersedia"}
          aria-label={`${isPlaying && !isPaused ? "Jeda" : "Putar"} ${sample.name}`}
          className={`absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border transition disabled:opacity-40 ${
            isPlaying
              ? "border-amber bg-amber text-ink shadow-[0_0_22px_rgba(240,169,60,0.3)]"
              : "border-cream/30 bg-ink/70 text-cream backdrop-blur group-hover:border-amber group-hover:bg-amber group-hover:text-ink"
          }`}
        >
          <Icon name={isPlaying && !isPaused ? "pause" : "play"} className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap gap-1.5">
          {sample.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-line px-2 py-0.5 text-[10px] text-muted"
            >
              {tag}
            </span>
          ))}
        </div>

        <h3 className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-cream">
          “{sample.name}”
        </h3>

        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          oleh <span className="font-semibold text-cream/85">{sample.username}</span> · {sample.license}
        </p>

        <div className="mt-4 flex items-center gap-3 border-t border-line/60 pt-3 text-[10px] font-medium text-muted">
          <a
            href={sample.url}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 font-semibold text-amber transition hover:gap-1.5"
          >
            Lihat sumber asli
            <Icon name="arrow-right" className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={!hasPreview || downloading}
            aria-label={`Unduh cuplikan ${sample.name}`}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-amber/40 px-2.5 py-1.5 text-[10px] font-bold text-amber transition hover:bg-amber/10 disabled:opacity-40"
          >
            <Icon name="download" className="h-3.5 w-3.5" />
            {downloading ? "Mengunduh..." : "Unduh"}
          </button>
        </div>
      </div>
    </article>
  );
}
